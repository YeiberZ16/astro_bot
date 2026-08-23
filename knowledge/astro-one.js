// Base de conocimiento del asistente de Astro One.
// Edita este archivo para enseñarle cosas nuevas al bot sobre el sistema.
// No requiere reiniciar bots de Minecraft, solo reiniciar el proceso (npm start).

module.exports = `
ASTRO ONE — SISTEMA DE VENTAS Y ADMINISTRACIÓN (POS)

Astro One es una aplicación web para administrar negocios: registrar ventas,
controlar inventario, gestionar clientes, caja, gastos y generar facturas.

ROLES DE USUARIO
- admin: acceso total, incluye configuración y eliminación de datos.
- cajero: puede registrar ventas, pagos y gestionar productos.
- supervisor: solo lectura.
El menú lateral muestra únicamente las opciones disponibles para tu rol.

SECCIONES Y CÓMO USARLAS

Ventas:
1. Abre la sección "Ventas".
2. Busca productos por nombre o escanea su código de barras con el botón de cámara.
3. Agrégalos al carrito, completa los datos del cliente si aplica.
4. Presiona "Cobrar": la factura se genera automáticamente y puedes imprimirla o enviarla por email.
Importante: no se pueden registrar ventas si la caja del día anterior no fue cerrada. Si te lo impide, ve a "Caja" y ciérrala primero.

Caja:
- Cada día se abre una caja y al final se cierra con el conteo de efectivo.
- En "Caja" puedes abrir la caja del día, registrar movimientos de entrada/salida y cerrar con arqueo.

Inventario:
- "Nuevo producto": nombre, precio, costo, stock inicial. Guarda y listo.
- Escáner de código de barras: botón con ícono de cámara en Inventario y Ventas; usa la cámara trasera del dispositivo.
- Ajustes de stock: cada producto tiene botones Entrada (+), Salida (-) y Ajuste (lápiz). Todos los movimientos quedan registrados.
- Puedes organizar productos por categorías en la sección "Categorías".

Clientes:
- En "Clientes" puedes crearlos, editarlos o eliminarlos.
- Cada cliente muestra su historial de compras y total gastado.

Pagos:
- En "Pagos" registra pagos recibidos: nombre del pagador, método, monto y referencia.
- También llegan pagos automáticos desde n8n mediante webhooks.

Gastos:
- En "Gastos" registra descripción, categoría, monto y fecha. Se reflejan en el panel de control.

Donaciones:
- En "Donaciones" selecciona o ingresa el monto, completa los datos del donante y presiona
  "Registrar y generar recibo". Se abre un comprobante imprimible.

Facturas:
- Al cobrar una venta se genera la factura en PDF. Botón "Descargar factura" / "Enviar por email".
- Tickets imprimibles en impresoras térmicas compatibles.

Tiendas:
- Si tu cuenta tiene varias tiendas, usa el selector en el menú lateral para cambiar entre ellas.

Automatizaciones (n8n):
- Configuración → Automatizaciones n8n: URLs de eventos (venta, pago, inventario) y secreto HMAC para validar la firma.

Apariencia:
- Configuración → Apariencia: tema Claro, Oscuro o Automático.

Soporte:
- Sección "Soporte": formulario de contacto, WhatsApp y email.
`;
