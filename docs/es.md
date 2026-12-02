# Guntamatic

Calderas de biomasa: lee en local las temperaturas de tu Guntamatic.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **Guntamatic** y haz clic en **Instalar**.
3. Espera a que el contenedor arranque.

## Configuración

En la pestaña **Configuración**, introduce la **dirección IP** de tu caldera (su interfaz web integrada debe ser accesible desde Gladys) y el intervalo de actualización (mínimo un minuto). **Probar la conexión** permite comprobarlo. Todo es local: sin cuenta ni nube.

## Uso

Los sensores de temperatura (°C) y de nivel (%) que informa la caldera aparecen en la pestaña Descubrimiento: añádelos a tus paneles. Son de solo lectura. Los sensores varían según el modelo y el firmware; los no instalados (-20 o -9) se ignoran y las demás unidades aún no se exponen.

## Escenas y paneles

**Disparadores**: _Caldera inaccesible_ y _Caldera accesible de nuevo_.  
**Acción**: _Actualizar la caldera_ (salidas `reachable` y `sensors`).  
**Widget**: _Caldera_ muestra temperaturas en directo, el estado de la conexión y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abre una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-guntamatic/issues).
