

# Priors

**Priors** es una herramienta basada en la web para crear y analizar redes bayesianas. 

Nombrada en honor a las prioris bayesianas, esta aplicación permite a los usuarios modelar visualmente problemas de decisión complejos, definir probabilidades condicionales y realizar inferencia exacta en tiempo real.

Está diseñada como una alternativa web moderna y ligera a herramientas clásicas de escritorio como GeNIe.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![React](https://img.shields.io/badge/built%20with-React-61DAFB.svg)

## ✨ Características

- **Lienzo interactivo**: Interfaz de arrastrar y soltar para crear nodos y definir dependencias.
- **Inferencia exacta**: Cálculo en tiempo real de probabilidades posteriores utilizando algoritmos de inferencia exacta (eliminación/enumeración de variables).
- **CPTs dinámicas**: Tablas de Probabilidad Condicional fáciles de editar para cada nodo.
- **Evidencia visual**: Haz clic para observar estados (establecer evidencia) y observa inmediatamente cómo se actualizan las probabilidades en toda la red.
- **Visualización de datos**: Gráficos de barras integrados dentro de los nodos para visualizar distribuciones de probabilidad.
- **Persistencia**: Guarda tus redes en el almacenamiento local del navegador o expórtalas/impórtalas como archivos JSON.
- **Diseño inspirado en Tufte**: Una estética limpia y centrada en la "tinta de datos" para un modelado sin distracciones.

## 🚀 Inicio rápido

### Requisitos previos

- Node.js (v16 o superior)
- npm o yarn

### Instalación

1. Clona el repositorio:
   ```bash
   git clone https://github.com/alesaccoia/priors.git
   cd priors
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:
   ```bash
   npm start
   # or
   npm run dev
   ```

4. Abre `http://localhost:3000` (o el puerto que se muestre en tu terminal) en tu navegador.

## 📖 Cómo usarlo

1. **Añadir nodos**: Haz clic en el botón **+ Nodo** en la barra de herramientas o presiona el atajo para agregar una variable al lienzo.
2. **Conectar**: Selecciona la herramienta **Conectar** (icono de flecha) para dibujar dependencias entre nodos (Padre → Hijo).
3. **Definir probabilidades**: Haz clic en cualquier nodo para abrir el **Panel de propiedades**. Aquí puedes renombrar el nodo, definir sus estados (por ejemplo, Verdadero/Falso, Alto/Medio/Bajo) y completar la Tabla de Probabilidad Condicional (CPT).
4. **Establecer evidencia**: Haz doble clic en una barra del gráfico del nodo o usa la flecha desplegable en el encabezado del nodo para observar un estado específico (por ejemplo, observar que "El césped está mojado").
5. **Analizar**: Observa cómo las probabilidades de todos los demás nodos se actualizan instantáneamente basándose en la evidencia proporcionada.

## 🛠 Stack tecnológico

- **React**: Biblioteca de interfaz de usuario
- **TypeScript**: Seguridad de tipos y lógica
- **Recharts**: Visualización de datos para las barras de probabilidad de los nodos
- **Tailwind CSS**: Sistema de estilos
- **Lucide React**: Iconografía

## 🤝 Contribuir

¡Las contribuciones son bienvenidas! No dudes en enviar un Pull Request.

1. Haz un fork del proyecto
2. Crea tu rama de características (`git checkout -b feature/AmazingFeature`)
3. Realiza un commit de tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Haz push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Distribuido bajo la Licencia MIT. Consulta `LICENSE` para más información.

## Agradecimientos

- Inspirado en el [GeNIe Modeler](https://www.bayesfusion.com/genie/) de BayesFusion.
- Dedicado a la obra de Judea Pearl.
