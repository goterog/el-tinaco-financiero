# El Tinaco Financiero - PRD

Aplicación educativa de visualización financiera que representa tu situación económica como un sistema de tanques y tuberías de agua, donde el flujo del agua representa el movimiento del dinero.

**Experience Qualities**:

1. **Intuitivo y Visual** - Las finanzas personales son complejas, pero verlas como agua fluyendo entre recipientes hace que los conceptos sean inmediatamente comprensibles.

2. **Interactivo y Responsive** - Los cambios en los controles se reflejan instantáneamente en el sistema, permitiendo experimentar con diferentes escenarios financieros en tiempo real.

3. **Educativo y Motivador** - Cada elemento visual enseña un concepto financiero importante, desde el flujo de caja hasta la libertad financiera, de forma memorable.

**Complexity Level**: Light Application (multiple features with basic state)

Esta es una aplicación de simulación financiera con múltiples características interactivas: sliders para controlar variables, categorías personalizables de gastos, animaciones complejas de flujo, y múltiples vistas de tanques conectados. Requiere estado persistente y lógica de cálculo pero no necesita autenticación ni backend complejo.

## Essential Features

**Sistema de Tanques Múltiples Conectados**
- Functionality: Visualización SVG de tres tanques principales (Liquidez, Activos Pasivos, y Deuda) conectados por tuberías animadas con flujo de agua visible
- Purpose: Mostrar cómo el dinero se mueve entre diferentes aspectos de las finanzas personales de forma clara y visual
- Trigger: Renderizado automático basado en los valores de ingresos, gastos y deuda
- Progression: Usuario ve el sistema completo → identifica cada tanque → observa tuberías conectadas → ve agua fluyendo en tiempo real → comprende relaciones financieras
- Success criteria: Los tres tanques son claramente distinguibles, las tuberías muestran dirección de flujo con animaciones fluidas (>30fps), y el volumen/velocidad del flujo es proporcional a los montos

**Animaciones de Flujo de Agua Mejoradas**
- Functionality: Partículas animadas que fluyen por las tuberías con velocidad y volumen variable según los montos, utilizando SVG animate y framer-motion
- Purpose: Hacer visualmente obvio cuánto dinero se está moviendo y en qué dirección
- Trigger: Automático cuando hay valores > 0 en ingresos, gastos o deuda
- Progression: Usuario configura monto → animación calcula velocidad → partículas/gotas aparecen → fluyen por tubería → llenan/vacían tanque destino
- Success criteria: Flujo visible incluso con valores pequeños, velocidad aumenta notablemente con montos mayores (2x velocidad por cada 10k adicional), mínimo 5 partículas visibles simultáneamente en cada tubería activa

**Categorías de Gastos Personalizables**
- Functionality: Sistema CRUD completo para crear/editar/eliminar categorías de gastos (Comida, Transporte, Renta, etc.) cada una con su propio control deslizante
- Purpose: Permitir a los usuarios desglosar y entender exactamente en qué gastan su dinero, en lugar de un solo valor de "gastos totales"
- Trigger: Usuario hace clic en "Agregar Categoría" → modal/formulario aparece → ingresa nombre → confirma → nueva categoría con slider aparece
- Progression: Agregar categoría → asignar monto con slider → ver tubería individual desde tanque → editar nombre/monto → eliminar si no es necesaria → total automático se actualiza
- Success criteria: Mínimo 3 categorías precargadas por defecto, máximo 15 categorías permitidas, cada categoría tiene su propia tubería de salida visible, suma total coincide con "Gastos" del indicador financiero

**Visualización Mejorada de Deuda**
- Functionality: Representación visual dual que muestra tanto el monto recibido (flujo entrante verde) como el costo total con intereses (flujo saliente rojo más grande)
- Purpose: Educar sobre el verdadero costo de la deuda mostrando que recibes X pero pagas X + intereses
- Trigger: Usuario ajusta slider de deuda o tasa de interés
- Progression: Usuario incrementa deuda → tubería roja brillante se anima hacia tanque principal → número muestra monto recibido → segunda animación más lenta muestra flujo saliente mayor (con intereses) → diferencia es visualmente obvia
- Success criteria: El flujo saliente de deuda es visiblemente más grueso/voluminoso que el entrante, color rojo/naranja distintivo, tooltip muestra cálculo exacto de intereses

**Indicadores de Salud Financiera en Tiempo Real**
- Functionality: Panel que muestra métricas calculadas (flujo neto, ratio de gastos, salud financiera) con badges de color y gráficos simples
- Purpose: Proveer feedback numérico preciso complementando la visualización gráfica
- Trigger: Actualización automática cada vez que cualquier valor cambia
- Progression: Usuario modifica input → cálculos se actualizan → colores de badges cambian → números animan transición → tooltips explican significados
- Success criteria: Actualización en <100ms, transiciones suaves de color, formato de moneda correcto (MXN), estados claros (Saludable/Precaución/Peligro)

**Modo Libertad Financiera**
- Functionality: Estado especial cuando ingresos pasivos ≥ gastos totales, con animaciones especiales (brillo, partículas) y mensaje celebratorio
- Purpose: Visualizar el concepto aspiracional clave de las finanzas personales
- Trigger: Ingreso pasivo supera o iguala gastos mensuales totales
- Progression: Usuario ajusta valores → umbral se alcanza → tanques brillan con efecto dorado → mensaje "🎉 Libertad Financiera" aparece → animación de ciclo autosuficiente se muestra
- Success criteria: Efecto visual inmediatamente notable y diferente del estado normal, mensaje claro y motivador, animación continua mientras se mantiene la condición

## Edge Case Handling

**Valores Extremos**: Si montos superan 100k, el sistema escala visualmente pero mantiene proporciones legibles usando logaritmos para la velocidad de flujo.

**Todas las Categorías Eliminadas**: Si el usuario elimina todas las categorías de gastos, mostrar mensaje sugerente "Agrega categorías para entender mejor tus gastos" con botón prominente.

**Deuda sin Ingresos**: Mostrar alerta visual crítica con tanque principal vacío parpadeante y mensaje de advertencia "⚠️ Sin ingresos para pagar deuda".

**Móviles con Pantallas Pequeñas**: Layout vertical apilado en <768px, con tanques más pequeños pero manteniendo legibilidad; sliders táctiles con áreas de toque de 44px mínimo.

**Animaciones en Dispositivos Lentos**: Usar prefers-reduced-motion para desactivar animaciones complejas y mostrar solo cambios de estado estáticos.

**Datos Persistentes Corruptos**: Si useKV retorna datos inválidos, aplicar valores por defecto seguros y mostrar toast informativo al usuario.

## Design Direction

El diseño debe evocar la estética de un diagrama de ingeniería hidráulica moderno pero accesible - preciso y técnico, pero cálido y educativo. La interfaz combina elementos blueprints industriales (líneas precisas, tipografía técnica, indicadores numéricos) con colores vibrantes del agua que fluye (azules, verdes, rojos transparentes). Cada animación debe reforzar comprensión, no decorar; cada tanque debe ser inmediatamente reconocible; cada número debe ser legible a primer vistazo.

## Color Selection

Paleta inspirada en diagramas hidráulicos técnicos con toques vibrantes para el agua:

- **Primary Color (Azul Ingeniería)**: `oklch(0.45 0.13 240)` - Representa estructura, confianza y sistema técnico. Usado en tanque principal, bordes y elementos estructurales.

- **Secondary Colors**: 
  - Azul Claro (Agua Clara): `oklch(0.7 0.12 195)` - Para ingreso activo/salario
  - Verde Menta: `oklch(0.55 0.01 240)` - Elementos secundarios y tuberías inactivas

- **Accent Color (Agua Flujo)**: `oklch(0.7 0.12 195)` - Color brillante para las animaciones de flujo de agua en las tuberías de ingresos, crea sensación de movimiento y liquidez.

- **Success (Verde Prosperidad)**: `oklch(0.65 0.15 155)` - Para ingresos pasivos, estados saludables y libertad financiera. Comunica crecimiento y estabilidad.

- **Warning (Amarillo Cautela)**: `oklch(0.7 0.15 45)` - Para gastos y estados de precaución. Visible pero no alarmante.

- **Destructive (Rojo Deuda)**: `oklch(0.6 0.22 25)` - Para deuda, estados peligrosos y flujos negativos. Intenso y llamativo.

**Foreground/Background Pairings**:
- Background (Gris Muy Claro): `oklch(0.98 0 0)` - White smoke / Foreground (Gris Oscuro): `oklch(0.25 0.01 240)` - Ratio 15.8:1 ✓
- Primary (Azul Oscuro): `oklch(0.45 0.13 240)` / White: `oklch(0.98 0 0)` - Ratio 7.2:1 ✓
- Accent (Azul Agua): `oklch(0.7 0.12 195)` / Dark Gray: `oklch(0.25 0.01 240)` - Ratio 8.5:1 ✓
- Destructive (Rojo): `oklch(0.6 0.22 25)` / White: `oklch(0.98 0 0)` - Ratio 5.1:1 ✓

## Font Selection

Combinación que equilibra precisión técnica con legibilidad humanista:

- **Space Grotesk (Bold/700)**: Para títulos y números importantes - tiene personalidad geométrica que refuerza la estética de diagramas técnicos
- **Inter (Regular/400, Medium/500, Semibold/600)**: Para textos de interfaz y descripciones - extremadamente legible en tamaños pequeños y pantallas de cualquier resolución

**Typographic Hierarchy**:
- H1 (Título Principal): Space Grotesk Bold / 36px / tracking-tight
- H2 (Títulos de Sección): Space Grotesk Semibold / 20px / tracking-tight  
- H3 (Subtítulos): Space Grotesk Semibold / 16px / normal
- Body (Texto General): Inter Regular / 14px / line-height 1.5
- Small (Descripciones): Inter Regular / 12px / line-height 1.4
- Numbers (Valores Financieros): Inter Medium / 16-24px / tabular-nums

## Animations

Las animaciones son el corazón de esta aplicación y deben sentirse fluidas como agua real:

**Flujo de Agua en Tuberías**: Partículas/gotas que se mueven continuamente usando SVG animate o framer-motion, con velocidad proporcional al monto (1s para montos bajos, 0.3s para montos altos). Efecto de gradiente animado que simula líquido fluyendo.

**Llenado/Vaciado de Tanques**: Transiciones suaves de 0.8s con easing ease-in-out cuando el nivel de agua sube o baja. Ondulaciones sutiles en la superficie del agua (oscilación de 2-3px) para dar vida.

**Aparición de Categorías**: Nuevas categorías de gastos entran con slide-in desde la derecha + fade-in simultáneo (0.3s), eliminación con slide-out hacia la izquierda + fade-out (0.2s).

**Modo Libertad Financiera**: Pulso dorado suave en los bordes de los tanques (2s loop), partículas brillantes flotando (opcional), y transición de color gradual del agua hacia tonos dorados/verdes.

**Feedback de Interacción**: Sliders con escala sutil (1.02x) en hover, botones con lift effect (translateY -2px + shadow), transiciones de color instantáneas (<100ms) para feedback inmediato.

## Component Selection

**Shadcn Components Utilizados**:
- **Card**: Para paneles de control e indicadores - modificado con backdrop-blur y border-2 para dar sensación de paneles flotantes
- **Slider**: Para todos los controles numéricos - personalizado por categoría con colores específicos (primary/success/warning/destructive)
- **Button**: Para agregar/eliminar categorías - variantes primary y destructive con iconos de Phosphor
- **Dialog**: Para modal de creación/edición de categorías - con animación de entrada suave
- **Badge**: Para estados de salud financiera - colores dinámicos según estado con iconos
- **Tooltip**: Información contextual en hover sobre tanques, tuberías y controles
- **Label**: Etiquetas accesibles para todos los inputs
- **Input**: Para nombres de categorías en el modal de edición

**Customizations**:
- **AnimatedPipe**: Componente SVG custom que renderiza tuberías con gradientes animados y partículas de flujo
- **WaterTank**: SVG custom con animaciones de llenado, efectos de agua realistas y estados visuales dinámicos
- **ExpenseCategory**: Card compuesto con slider + botones de edición/eliminación + visualización de tubería individual

**States**:
- Sliders: Default (gris), Dragging (color de categoría brillante), Disabled (opacidad 0.5)
- Botones: Hover (elevación + brillo), Active (presionado), Disabled (gris opaco)
- Tanques: Normal, Danger (palpitante), Freedom (dorado brillante), Empty (gris translúcido)
- Categorías: Default, Editing (borde azul), Deleting (fade-out rojo)

**Icon Selection (Phosphor Icons)**:
- Drop (fill) - Logo e identidad del agua
- Plus - Agregar nueva categoría
- Trash - Eliminar categoría  
- PencilSimple - Editar nombre de categoría
- TrendUp / TrendDown - Indicadores de flujo positivo/negativo
- CheckCircle - Estado saludable
- WarningCircle - Estados de precaución/peligro
- Info (fill) - Tooltips informativos

**Spacing**:
- Gap entre secciones: gap-8 (2rem)
- Padding de cards: p-5 / p-6 (1.25rem / 1.5rem)
- Gap en listas: gap-4 (1rem)  
- Margen de elementos pequeños: gap-2 (0.5rem)
- Espacio de tanques: gap-12 en desktop, gap-6 en mobile

**Mobile (<768px)**:
- Layout vertical único: Tanques arriba (stack vertical) → Controles centro → Indicadores abajo
- Tanques escalan a 70% del tamaño desktop pero mantienen proporciones
- Sliders ocupan ancho completo con labels apilados verticalmente
- Categorías colapsables en accordions para ahorrar espacio
- Botones de acción (agregar categoría) fijos en bottom con elevación
- Animaciones de flujo simplificadas (menos partículas) para mejor performance
