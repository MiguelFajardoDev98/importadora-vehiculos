const STATES = {
  CLOSED: 'CLOSED',
  OPEN: 'OPEN',
  HALF_OPEN: 'HALF_OPEN'
};

var API_BASE = window.API_BASE || 'https://importadora-vehiculos.onrender.com';

function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

class CircuitBreaker {
  constructor(options = {}) {
    this.failureThreshold = options.failureThreshold || 3;
    this.resetTimeout = options.resetTimeout || 5000;
    this.requestTimeout = options.requestTimeout || 2000;
    this.state = STATES.CLOSED;
    this.failures = 0;
    this.successes = 0;
    this.nextAttempt = null;
    this.halfOpenSuccesses = 0;
    this.halfOpenMaxSuccesses = 2;
    this.onStateChange = null;
    this.onFallback = null;
  }

  getState() {
    return this.state;
  }

  getStats() {
    return {
      state: this.state,
      failures: this.failures,
      successes: this.successes,
      attempts: this.failures + this.successes,
      nextAttempt: this.nextAttempt,
      failureThreshold: this.failureThreshold,
      resetTimeout: this.resetTimeout,
      requestTimeout: this.requestTimeout
    };
  }

  canExecute() {
    if (this.state === STATES.CLOSED) {
      return true;
    }

    if (this.state === STATES.OPEN) {
      const now = Date.now();
      if (now >= this.nextAttempt) {
        this.transitionToHalfOpen();
        return true;
      }
      return false;
    }

    if (this.state === STATES.HALF_OPEN) {
      return true;
    }

    return false;
  }

  async execute(fn, correlationId) {
    if (!this.canExecute()) {
      const timeUntilRetry = Math.max(0, this.nextAttempt - Date.now());
      throw new Error(`Circuit OPEN. Retry in ${(timeUntilRetry / 1000).toFixed(1)}s`);
    }

    return new Promise(async (resolve, reject) => {
      const timeoutId = setTimeout(() => {
        clearTimeout(timeoutId);
        this.onFailure('TIMEOUT', correlationId);
        reject(new Error(`Request timeout after ${this.requestTimeout}ms`));
      }, this.requestTimeout);

      try {
        const result = await fn();
        clearTimeout(timeoutId);
        this.onSuccess(correlationId);
        resolve(result);
      } catch (error) {
        clearTimeout(timeoutId);
        this.onFailure('ERROR', correlationId);
        reject(error);
      }
    });
  }

  onSuccess(correlationId) {
    this.successes++;

    if (this.state === STATES.HALF_OPEN) {
      this.halfOpenSuccesses++;
      if (this.halfOpenSuccesses >= this.halfOpenMaxSuccesses) {
        this.transitionToClosed(correlationId);
      }
    }
  }

  onFailure(type, correlationId) {
    this.failures++;
    this.lastFailureTime = Date.now();

    if (this.state === STATES.HALF_OPEN) {
      this.transitionToOpen(correlationId);
      return;
    }

    if (this.state === STATES.CLOSED) {
      if (this.failures >= this.failureThreshold) {
        this.transitionToOpen(correlationId);
      }
    }
  }

  transitionToOpen(correlationId) {
    if (this.state !== STATES.OPEN) {
      this.state = STATES.OPEN;
      this.nextAttempt = Date.now() + this.resetTimeout;
      if (this.onStateChange) {
        this.onStateChange(this.state, correlationId);
      }
    }
  }

  transitionToHalfOpen() {
    this.state = STATES.HALF_OPEN;
    this.halfOpenSuccesses = 0;
    if (this.onStateChange) {
      this.onStateChange(this.state);
    }
  }

  transitionToClosed(correlationId) {
    this.state = STATES.CLOSED;
    this.failures = 0;
    this.halfOpenSuccesses = 0;
    this.nextAttempt = null;
    if (this.onStateChange) {
      this.onStateChange(this.state, correlationId);
    }
  }

  reset() {
    this.state = STATES.CLOSED;
    this.failures = 0;
    this.successes = 0;
    this.halfOpenSuccesses = 0;
    this.lastFailureTime = null;
    this.nextAttempt = null;
    if (this.onStateChange) {
      this.onStateChange(this.state);
    }
  }

  setRequestTimeout(timeout) {
    this.requestTimeout = timeout;
  }
}

class Logger {
  constructor(containerId) {
    this.container = document.getElementById(containerId);
  }

  log(message, level = 'INFO', correlationId = null, circuitState = 'CLOSED') {
    const entry = document.createElement('div');
    entry.className = `log-entry ${level}`;

    const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 23);

    const metaHTML = `
      <div class="log-meta">
        <span class="log-meta-item">
          <span>🕐</span>
          <span>${timestamp}</span>
        </span>
        ${correlationId ? `
          <span class="log-meta-item">
            <span>🔗</span>
            <span class="log-correlation-id">${correlationId.substring(0, 8)}</span>
          </span>
        ` : ''}
        <span class="log-circuit-state ${circuitState}">${circuitState}</span>
      </div>
    `;

    entry.innerHTML = metaHTML + `<div class="log-message">${message}</div>`;

    this.container.insertBefore(entry, this.container.firstChild);

    if (this.container.children.length > 150) {
      this.container.removeChild(this.container.lastChild);
    }
  }

  info(message, correlationId = null) {
    this.log(message, 'INFO', correlationId, circuitBreaker.getState());
  }

  error(message, correlationId = null) {
    this.log(message, 'ERROR', correlationId, circuitBreaker.getState());
  }

  warning(message, correlationId = null) {
    this.log(message, 'WARNING', correlationId, circuitBreaker.getState());
  }

  debug(message, correlationId = null) {
    this.log(message, 'DEBUG', correlationId, circuitBreaker.getState());
  }

  clear() {
    this.container.innerHTML = '';
  }
}

const circuitBreaker = new CircuitBreaker({
  failureThreshold: 3,
  resetTimeout: 5000,
  requestTimeout: 2000
});

const logger = new Logger('logs-container');

circuitBreaker.onStateChange = (state, correlationId) => {
  updateCircuitUI();
  if (correlationId) {
    if (state === STATES.OPEN) {
      logger.warning(`Circuit Breaker OPEN - Servicios de aduanas temporalmente no disponibles`, correlationId);
    } else if (state === STATES.HALF_OPEN) {
      logger.info(`Circuit Breaker HALF_OPEN - Probando recuperación del servicio`, correlationId);
    } else if (state === STATES.CLOSED) {
      logger.info(`Circuit Breaker CLOSED - Servicio restaurado`, correlationId);
    }
  }
};

circuitBreaker.onFallback = () => {
  showFallbackNotification();
};

let fallbackTimeout = null;
let currentCorrelationId = null;

function showFallbackNotification() {
  const notification = document.getElementById('fallback-notification');
  notification.classList.add('show');

  if (fallbackTimeout) {
    clearTimeout(fallbackTimeout);
  }

  fallbackTimeout = setTimeout(() => {
    notification.classList.remove('show');
  }, 5000);
}

function hideFallbackNotification() {
  const notification = document.getElementById('fallback-notification');
  notification.classList.remove('show');
  if (fallbackTimeout) {
    clearTimeout(fallbackTimeout);
  }
}

function updateCircuitUI() {
  const stats = circuitBreaker.getStats();
  const indicator = document.getElementById('circuit-indicator');
  const stateName = document.getElementById('circuit-state-name');
  const stateDesc = document.getElementById('circuit-state-desc');

  indicator.className = `circuit-indicator ${stats.state}`;
  indicator.textContent = stats.state === STATES.HALF_OPEN ? '⏳' : stats.state === STATES.OPEN ? '🔴' : '✅';
  stateName.textContent = stats.state;

  const descriptions = {
    CLOSED: 'Operación Normal',
    OPEN: 'Circuito Abierto',
    HALF_OPEN: 'Probando Recuperación'
  };
  stateDesc.textContent = descriptions[stats.state];

  document.getElementById('stat-attempts').textContent = stats.attempts;
  document.getElementById('stat-failures').textContent = stats.failures;
  document.getElementById('stat-successes').textContent = stats.successes;

  if (stats.state === STATES.OPEN && stats.nextAttempt) {
    const timeLeft = Math.max(0, stats.nextAttempt - Date.now());
    stateDesc.textContent = `Reintento en ${(timeLeft / 1000).toFixed(1)}s`;
  }
}

const app = {
  async fetchConCb(endpoint, options = {}) {
    currentCorrelationId = generateUUID();

    logger.debug(`Iniciando petición a ${endpoint}`, currentCorrelationId);

    const fn = async () => {
      const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
          ...options.headers,
          'X-Correlation-ID': currentCorrelationId
        }
      });

      const correlationIdFromServer = response.headers.get('X-Correlation-ID');
      if (correlationIdFromServer) {
        currentCorrelationId = correlationIdFromServer;
      }

      const data = await response.json();

      if (!response.ok) {
        throw { 
          status: response.status, 
          data,
          correlationId: currentCorrelationId
        };
      }

      return { ...data, correlationId: currentCorrelationId };
    };

    return circuitBreaker.execute(fn, currentCorrelationId);
  },

  async cargarInventario() {
    try {
      logger.info('Conectando con servidor de inventario...');
      const data = await this.fetchConCb('/inventario');
      this.renderCatalog(data.data);
      const total = data.data ? data.data.length : 0;
      document.getElementById('stat-total').textContent = total;
      logger.info(`Catálogo cargado: ${total} vehículos disponibles`, currentCorrelationId);
    } catch (error) {
      logger.error(`Error de conexión: ${error.message}`, currentCorrelationId);
      document.getElementById('stat-total').textContent = '0';
    }
  },

  renderCatalog(vehiculos) {
    const container = document.getElementById('catalog');
    container.innerHTML = vehiculos.map((v, index) => `
      <div class="vehicle-card">
        <div class="vehicle-image">🚙</div>
        <div class="vehicle-body">
          <span class="vehicle-badge">Importación</span>
          <h3 class="vehicle-title">${v.marca} ${v.modelo}</h3>
          <div class="vehicle-specs">
            <span class="vehicle-spec">📅 ${v.ano}</span>
            <span class="vehicle-spec">🏷️ ID: ${v.id}</span>
          </div>
          <div class="vehicle-price">$${v.precio.toLocaleString()}</div>
          <div class="vehicle-stock">${v.cantidad} unidades disponibles</div>
          <button class="btn btn-primary" onclick="app.solicitarInfo('${v.id}')" ${v.cantidad === 0 ? 'disabled' : ''}>
            ${v.cantidad === 0 ? 'Agotado' : 'Solicitar Información'}
          </button>
        </div>
      </div>
    `).join('');
  },

  async solicitarInfo(vehiculoId) {
    const correlationId = generateUUID();
    logger.info(`Solicitando información de vehículo ${vehiculoId}`, correlationId);

    try {
      logger.debug('Consultando servicio de aduanas...', correlationId);

      const data = await this.fetchConCb('/aduanas');

      hideFallbackNotification();

      logger.info('✅ Estado de aduanas verificado', correlationId);
      logger.debug(`Resultado: ${data.data.join(', ')}`, correlationId);

      this.mostrarModalInfo(vehiculoId, data.data);

    } catch (error) {
      logger.error(`⚠️ Servicio de aduanas no disponible: ${error.message}`, correlationId);

      const state = circuitBreaker.getState();
      if (state === STATES.OPEN) {
        circuitBreaker.onFallback && circuitBreaker.onFallback();
        logger.warning('🔄 Fallback activo - UI no afectada', correlationId);
        this.mostrarModalInfo(vehiculoId, ['Estado: Verificación en proceso']);
      } else if (error.message.includes('timeout')) {
        logger.warning('⏱️ Timeout en servicio de aduanas', correlationId);
        this.mostrarModalInfo(vehiculoId, ['Estado: Tiempo de espera excedido']);
      }
    }

    updateCircuitUI();
  },

  mostrarModalInfo(vehiculoId, aduanaStatus) {
    alert(`Vehículo: ${vehiculoId}\nEstado de Aduanas: ${aduanaStatus.join('\n')}\n\nSu solicitud ha sido registrada. Nos pondremos en contacto pronto.`);
  },

  resetCircuit() {
    const correlationId = generateUUID();
    circuitBreaker.reset();
    hideFallbackNotification();
    logger.warning('🔄 Circuit Breaker reseteado manualmente', correlationId);
    updateCircuitUI();
  },

  clearLogs() {
    logger.clear();
    logger.info('Panel de logs limpiado');
  },

init() {
    logger.info('═══════════════════════════════════════');
    logger.info('Sistema iniciado - v1.0.0');
    logger.info('═══════════════════════════════════════');

    this.setupSidebar();
    this.cargarInventario();

    document.getElementById('timeout-input').addEventListener('change', (e) => {
      const timeout = parseInt(e.target.value);
      circuitBreaker.setRequestTimeout(timeout);
    });

    setInterval(() => {
      const state = circuitBreaker.getState();
      if (state === STATES.OPEN) {
        const timeLeft = Math.max(0, circuitBreaker.nextAttempt - Date.now());
        document.getElementById('circuit-state-desc').textContent = 'Reintento en ' + (timeLeft / 1000).toFixed(1) + 's';
      }
    }, 100);
  },

  setupSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebar-toggle');
    const sidebarLabel = document.getElementById('sidebar-label');
    const overlay = document.getElementById('sidebar-overlay');
    
    if (!sidebar || !sidebarToggle) return;
    
    // Desktop
    const isMobile = window.innerWidth <= 768;
    
    if (!isMobile) {
      // Desktop: starts collapsed (only icon visible)
      sidebar.classList.add('collapsed');
      document.getElementById('mobile-sidebar-btn').style.display = 'none';
      
      sidebarToggle.addEventListener('click', function() {
        if (sidebar.classList.contains('collapsed')) {
          sidebar.classList.remove('collapsed');
          sidebar.classList.add('expanded');
          sidebarToggle.querySelector('span:last-child').textContent = 'Ocultar';
        } else {
          sidebar.classList.add('collapsed');
          sidebar.classList.remove('expanded');
          sidebarToggle.querySelector('span:last-child').textContent = 'Estado';
        }
      });
    } else {
      // Mobile: starts hidden
      sidebar.classList.add('collapsed');
      sidebarToggle.style.display = 'none';
      
      const mobileBtn = document.getElementById('mobile-sidebar-btn');
      if (mobileBtn) {
        mobileBtn.style.display = 'flex';
        
        mobileBtn.addEventListener('click', function() {
          sidebar.classList.remove('collapsed');
          sidebar.classList.add('expanded');
          if (overlay) overlay.classList.add('show');
        });
        
        if (overlay) {
          overlay.addEventListener('click', function() {
            sidebar.classList.add('collapsed');
            sidebar.classList.remove('expanded');
            overlay.classList.remove('show');
          });
        }
      }
    }
  },

  setupMobileSidebar() {
    const isMobile = window.innerWidth <= 768;
    const sidebar = document.getElementById('sidebar');
    const mobileBtn = document.getElementById('mobile-sidebar-btn');
    const overlay = document.getElementById('sidebar-overlay');
    
    if (isMobile && mobileBtn && sidebar) {
      sidebar.classList.add('collapsed');
      mobileBtn.style.display = 'flex';
      mobileBtn.onclick = function() {
        sidebar.classList.remove('collapsed');
        if (overlay) overlay.classList.add('show');
      };
      if (overlay) {
        overlay.onclick = function() {
          sidebar.classList.add('collapsed');
          overlay.classList.remove('show');
        };
      }
    } else if (mobileBtn) {
      mobileBtn.style.display = 'none';
    }
  }
};

document.addEventListener('DOMContentLoaded', () => app.init());
