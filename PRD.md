# Planning Guide

**Experience Qualities**:

**Experience Qualities**:


- Functionality: Renderiza un tinaco grande SVG con nivel de agua animado que responde a valores de ingresos/gastos

- Success criteria: El nivel de agua cambia suavemente (< 300ms) cuando se modifican ingresos o gastos, con animaciones fluidas

- Purpose: Permite ex


- Functionality: Renderiza un tinaco grande SVG con nivel de agua animado que responde a valores de ingresos/gastos
- Trigger: Automático basado en valores de sliders
- Success criteria: Animación de flujo es proporcional a l
**Visualización de Deuda**
- Success criteria: El nivel de agua cambia suavemente (< 300ms) cuando se modifican ingresos o gastos, con animaciones fluidas


- Functionality: Sistema de color y badges que muestran estado financiero (verde = superávit, amarillo = equilibrio, rojo = déficit)
- Trigger: Actualización automática basada en flujo neto (ingresos - gastos)
- Success criteria: Transiciones d
**Modo Libertad Financiera**
- Purpose: Visualiza el concepto aspiracional de independencia financiera




- Trigger: Automático basado en valores de sliders



**Visualización de Deuda**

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

- Tablet: Layout v












































































