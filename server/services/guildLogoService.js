// Конвертация bytea (Buffer) из guild."Guild"."Logo" в hex-строку из 64 символов (8x8 нибблов)
function logoBufferToHex(logoBuffer) {
  if (!logoBuffer || !Buffer.isBuffer(logoBuffer)) return null;
  const hex = logoBuffer.toString('hex');
  return hex.length >= 64 ? hex.slice(0, 64) : hex.padEnd(64, '0');
}

module.exports = { logoBufferToHex };
