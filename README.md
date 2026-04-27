### Sistema de Gestión de Stock - Fábrica de Colchones
Esta solución integral permite gestionar el ciclo de vida de los insumos en una planta industrial, desde la relación con proveedores hasta el consumo interno en la línea de producción. El sistema está construido sobre una arquitectura moderna con un Backend (API REST) y un Frontend (SPA) totalmente independientes.

Arquitectura del Proyecto
El sistema se divide en dos componentes principales:
Backend (NestJS): API robusta encargada de la lógica de negocio, validaciones con TypeScript y persistencia de datos.
*Frontend (React): Interfaz de usuario de alto rendimiento que consume la API, utilizando Material UI para la experiencia de usuario y Recharts para la analítica.

## Funcionalidades Clave
Dashboard de KPIs:

*Valorización de Inventario: Cálculo total en pesos ($) del stock disponible.

*Métricas de Volumen: Cantidad total de insumos centralizada.

*Alertas Inteligentes: Notificación automática de insumos por debajo del stock mínimo.

*Gestión de Flujos:

 **Registro de ingresos desde proveedores.

 **Control de entregas de insumos a los sectores internos de la fábrica.

*Visualización de Datos: Gráficos de líneas que comparan el flujo de entrada vs. salida de materiales.

## Configuración para Desarrollo
1. Backend (NestJS)
Bash
cd backend-folder
npm install
npm run start:dev
Asegúrate de configurar el archivo .env con las credenciales de la base de datos.

2. Frontend (Next.js)
Bash
cd frontend-folder
npm install
npm run dev
Configura la variable NEXT_PUBLIC_API_URL para apuntar al servidor de NestJS.

## Dashboard e Indicadores
El sistema transforma los registros técnicos en decisiones estratégicas mediante el uso de Recharts:

*Análisis de Tendencias: El gráfico de líneas permite prever la demanda de insumos basándose en el historial de ingresos y entregas.

*Gestión de Críticos: Una sección dedicada lista automáticamente los insumos que requieren reposición inmediata para evitar paradas en la producción de colchones.

## Colaboradores
*Chavez, Juan  - Desarrollador Fullstack
*Tocchetti, Pablo - Desarrollador Fullstack
