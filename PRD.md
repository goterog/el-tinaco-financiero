# Planning Guide

"El Tinaco Financiero" es una aplicación web educativa que transforma conceptos financieros abstractos en visualizaciones tangibles usando la metáfora del agua como dinero, donde un sistema de tinacos, tuberías y flujos representa de forma intuitiva el flujo de efectivo personal.

**Experience Qualities**:
1. **Enlightening** - Los usuarios deben tener momentos "ajá" al ver conceptos financieros abstractos convertirse en flujos visuales de agua que pueden manipular y comprender inmediatamente
2. **Serene** - Las animaciones fluidas y los movimientos suaves del agua crean una experiencia contemplativa que reduce la ansiedad asociada con las finanzas personales
3. **Empowering** - La interactividad directa con sliders y controles permite experimentación sin riesgo, ayudando a los usuarios a visualizar escenarios financieros y tomar mejores decisiones

**Complexity Level**: Light Application (multiple features with basic state) - Combina visualización interactiva en tiempo real con controles de entrada, pero mantiene un alcance enfocado en educación financiera básica sin requerir autenticación, múltiples vistas o persistencia compleja de datos

## Essential Features

**Visualización Central del Tinaco Principal**
- Functionality: Renderiza un tinaco grande SVG con nivel de agua animado que responde a valores de ingresos/gastos
- Purpose: Representa visualmente la liquidez disponible del usuario de forma inmediata y comprensible
- Trigger: Se carga automáticamente al abrir la aplicación
- Progression: Usuario ve tinaco → nivel de agua se anima según valores iniciales → usuario ajusta sliders → nivel responde en tiempo real
- Success criteria: El nivel de agua cambia suavemente (< 300ms) cuando se modifican ingresos o gastos, con animaciones fluidas

**Controles Interactivos (Sliders)**
- Functionality: Panel con 5 sliders para ajustar ingreso activo, ingreso pasivo, gastos, tasa de interés de deuda, y monto de deuda
- Purpose: Permite experimentación con diferentes escenarios financieros para ver impacto visual inmediato
- Trigger: Usuario mueve un slider
- Progression: Usuario arrastra slider → valor se actualiza → visualización responde instantáneamente → tooltips muestran valores numéricos
- Success criteria: Cambios en sliders actualizan visualización en < 100ms sin lag, con valores formateados correctamente en moneda

**Sistema de Tuberías Animadas**
- Functionality: Tuberías SVG que muestran flujo de agua desde fuentes de ingreso hacia el tinaco, y desde el tinaco hacia gastos
- Purpose: Visualiza el concepto de flujo de efectivo (cash flow) de forma tangible y comprensible
- Trigger: Automático basado en valores de sliders
- Progression: Valores de ingreso > 0 → tubería de ingreso activo muestra animación de flujo → agua "entra" al tinaco → usuario incrementa gastos → grifo se abre más → agua sale más rápido
- Success criteria: Animación de flujo es proporcional a la cantidad de dinero, con velocidad y grosor visual que reflejan magnitud

**Visualización de Deuda**
- Functionality: Tubería especial con indicador visual que muestra el costo real de la deuda (recibes X pero debes devolver X * (1 + interés))
- Purpose: Educa sobre el verdadero costo de la deuda y los intereses compuestos de forma visual
- Trigger: Usuario ajusta slider de deuda o tasa de interés
- Progression: Usuario incrementa deuda → tubería de deuda se ilumina → muestra flujo entrante (préstamo) → indicador visual muestra cantidad a devolver (mayor) → usuario ve impacto en salud financiera
- Success criteria: Diferencia entre cantidad recibida y cantidad a pagar es visualmente clara, con colores de advertencia (rojo/naranja)

**Indicadores de Salud Financiera**
- Functionality: Sistema de color y badges que muestran estado financiero (verde = superávit, amarillo = equilibrio, rojo = déficit)
- Purpose: Feedback inmediato sobre sostenibilidad financiera del escenario actual
- Trigger: Actualización automática basada en flujo neto (ingresos - gastos)
- Progression: Usuario configura valores → sistema calcula flujo neto → color del tinaco/agua cambia → badge muestra estado → tooltip explica significado
- Success criteria: Transiciones de color suaves, umbrales claros (verde si flujo neto > 20% ingresos, amarillo si entre 0-20%, rojo si negativo)

**Modo Libertad Financiera**
- Functionality: Estado especial visual cuando ingresos pasivos > gastos, mostrando que el tinaco se mantiene lleno sin trabajo activo
- Purpose: Visualiza el concepto aspiracional de independencia financiera
- Trigger: Ingreso pasivo supera gastos mensuales
- Progression: Usuario incrementa ingreso pasivo → supera gastos → animación especial se activa → mensaje celebratorio aparece → visual muestra autosuficiencia
- Success criteria: Efecto visual distintivo (brillo, partículas, o cambio de color) que es claramente diferente del estado normal

## Edge Case Handling

**Valores Extremos en Sliders**: Si el usuario configura valores muy altos que rompen las proporciones visuales, el tinaco escala pero mantiene legibilidad y las animaciones siguen siendo fluidas

**Deuda sin Ingresos**: Si el usuario tiene deuda pero cero ingresos, mostrar visual de alerta severa con el tinaco completamente vacío y grifo de deuda goteando, indicando situación crítica

**Ingresos Masivos vs Gastos Mínimos**: El tinaco visual se llena pero mantiene un máximo visual para no romper el layout, con un indicador numérico de "overflow" mostrando el excedente

**Mobile Touch Interactions**: Los sliders funcionan correctamente con touch, con áreas táctiles de mínimo 44x44px y feedback visual inmediato al tocar

**Carga Inicial**: Mientras se carga la app, mostrar un skeleton loader con la silueta del tinaco para evitar flash de contenido sin estilo

**Animaciones en Dispositivos Lentos**: Detectar rendimiento y reducir complejidad de animaciones si es necesario, priorizando responsividad sobre efectos visuales

## Design Direction

El diseño debe evocar sensaciones de claridad, fluidez y control, combinando la estética técnica de diagramas de ingeniería con la calidez de una herramienta educativa. Los usuarios deben sentir que están interactuando con un simulador preciso pero accesible, donde la complejidad financiera se vuelve visual y comprensible. La experiencia debe ser como ver un sistema hidráulico transparente funcionando en tiempo real, donde cada elemento tiene propósito claro y las animaciones refuerzan el entendimiento en lugar de distraer.

## Color Selection

Un sistema de colores que usa azul para representar recursos (agua/dinero) en diferentes estados, verde para salud y crecimiento positivo, y gradientes cálidos para advertencias y deuda.

- **Primary Color**: Azul océano profundo (oklch(0.45 0.13 240)) - Representa el agua/dinero como recurso fundamental, comunicando estabilidad, confianza y profesionalismo financiero
- **Secondary Colors**: 
  - Verde esmeralda (oklch(0.65 0.15 155)) para salud financiera, ingresos pasivos y estados positivos
  - Gris acero (oklch(0.55 0.01 240)) para elementos estructurales como tuberías y contenedores
- **Accent Color**: Turquesa vibrante (oklch(0.7 0.12 195)) para acentos de interactividad, flujos activos y elementos que demandan atención
- **Warning/Debt Colors**: Gradiente de naranja cálido (oklch(0.7 0.15 45)) a rojo coral (oklch(0.6 0.22 25)) para representar deuda, alertas y estados negativos
- **Foreground/Background Pairings**: 
  - Background blanco suave (oklch(0.98 0 0)): Texto gris oscuro (oklch(0.25 0.01 240)) - Ratio 14.2:1 ✓
  - Primary Azul (oklch(0.45 0.13 240)): Texto blanco (oklch(0.98 0 0)) - Ratio 7.8:1 ✓
  - Accent Turquesa (oklch(0.7 0.12 195)): Texto gris oscuro (oklch(0.25 0.01 240)) - Ratio 10.5:1 ✓
  - Alert Naranja (oklch(0.7 0.15 45)): Texto gris oscuro (oklch(0.25 0.01 240)) - Ratio 9.8:1 ✓

## Font Selection

La tipografía debe comunicar precisión técnica sin sacrificar accesibilidad, combinando una sans-serif geométrica moderna para títulos con una sans-serif humanista legible para contenido, evocando tanto confianza profesional como claridad educativa.

- **Display Font**: Space Grotesk - Bold, geométrica y distintiva para el título "El Tinaco Financiero" y headers principales
- **UI Font**: Inter - Versátil, altamente legible en tamaños pequeños, perfecta para labels, valores numéricos y tooltips

**Typographic Hierarchy**:
- H1 (App Title): Space Grotesk Bold/32px/tight tracking (-0.02em)/line-height 1.1 - Título principal de la app
- H2 (Section Headers): Space Grotesk Semibold/20px/normal tracking/line-height 1.3 - Headers de secciones como "Controles" e "Indicadores"
- Body (Labels & Tooltips): Inter Regular/14px/normal tracking/line-height 1.5 - Texto descriptivo y labels de controles
- Caption (Numeric Values): Inter Medium/16px/tabular nums/line-height 1.4 - Valores monetarios y porcentajes en sliders
- Small (Helper Text): Inter Regular/12px/slight tracking (0.01em)/line-height 1.4 - Texto de ayuda y descripciones breves

## Animations

Las animaciones deben reforzar el entendimiento del flujo financiero usando movimiento fluido que imite comportamiento real del agua, creando una experiencia contemplativa que ayuda a la comprensión sin distraer. Cada animación debe tener un propósito educativo claro: mostrar flujo, indicar cambios de estado, o guiar la atención hacia información importante.

**Animaciones Clave**:
- Nivel de agua en tinaco: Transición suave (400-600ms ease-in-out) cuando cambian ingresos/gastos, imitando física real de llenado/vaciado
- Flujo en tuberías: Animación continua de gradiente o partículas moviéndose para mostrar dirección y velocidad del flujo de dinero
- Sliders: Feedback inmediato (100ms) con subtle scale (1.05) en thumb al interactuar
- Cambios de color de estado: Transición gradual (300ms) entre verde/amarillo/rojo para evitar cambios jarring
- Tooltips: Fade in suave (200ms) con slight translation hacia arriba (4px) para entrada elegante
- Modo libertad financiera: Animación celebratoria sutil como shimmer effect o gentle pulse en el tinaco cuando se alcanza

## Component Selection

**Components**: 
- Card (Shadcn) para el panel de controles en el lado derecho, con background semi-transparente y blur para efecto glassmorphism
- Slider (Shadcn) para todos los controles de entrada, personalizados con colores del tema y mayor tamaño de thumb para touch
- Tooltip (Shadcn) para explicaciones educativas sobre cada elemento visual (tinaco, tuberías, etc.)
- Badge (Shadcn) para indicadores de estado financiero (saludable, justo, peligro)
- Progress (Shadcn modificado) para mostrar porcentaje de capacidad del tinaco si es necesario

**Customizations**: 
- Componente SVG custom para el sistema de tinaco y tuberías, usando máscaras SVG para el efecto de agua que sube/baja
- Componente de tubería animada custom usando SVG linearGradient con animación de offset para simular flujo
- Componente de grifo interactivo que responde a estado de gastos con rotación visual

**States**: 
- Sliders: Default con track gris claro, active con track del color del tipo (azul para ingresos, rojo para deuda), disabled con opacity 0.5
- Botones (si hay): Primary con background azul sólido, hover con brightness aumentado y lift sutil (translateY -2px)
- Cards: Default con border sutil, hover con shadow incrementada (solo si son interactivas)
- Tooltips: Aparecen con delay de 300ms, permanecen mientras hover está activo

**Icon Selection**: 
- @phosphor-icons/react: Drop para agua/liquidez, TrendUp/TrendDown para flujos positivos/negativos,WarningCircle para alertas de deuda, CheckCircle para estado saludable, Pipe para tuberías

**Spacing**: 
- Gap entre sliders: gap-6 (24px) para permitir cómoda interacción en touch
- Padding del panel de controles: p-6 en desktop, p-4 en mobile
- Margin entre secciones principales: mb-8 (32px) para separación clara
- Spacing interno de Cards: p-5

**Mobile**: 
- Desktop: Layout de 2 columnas con visualización a la izquierda (60%) y controles a la derecha (40%)
- Tablet: Layout vertical con visualización arriba (altura fija de 400px) y controles abajo con scroll
- Mobile: Visualización más compacta (300px altura) con controles en acordeón colapsable para ahorrar espacio, priorizando la visualización
- Sliders en mobile: Altura de track aumentada a 8px y thumb a 24px para mejor touch target
- Tipografía en mobile: H1 reduce a 24px, body mantiene 14px para legibilidad
