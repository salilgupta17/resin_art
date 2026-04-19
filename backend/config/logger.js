const winston = require('winston');

// Combine typical Winston formatting variables
const { combine, timestamp, printf, colorize } = winston.format;

// Format print structure layout
const myFormat = printf(({ level, message, timestamp }) => {
  return `[${timestamp}] ${level}: ${message}`;
});

const logger = winston.createLogger({
  level: 'info',
  format: combine(
    timestamp(),
    myFormat
  ),
  transports: [
    // 1. Separate error-only triggers for immediate debugging focus
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    
    // 2. Comprehensive route history and status logging
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
});

// Broadcast output strictly into the active Server console if in Development Mode
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: combine(
      colorize(),
      timestamp(),
      myFormat
    )
  }));
}

module.exports = logger;
