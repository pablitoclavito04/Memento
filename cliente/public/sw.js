// Service worker de Memento: recibe los recordatorios que envía el servidor
// (notificaciones push) y los muestra, aunque Memento esté cerrado. El
// servidor lo sirve en /sw.js para que valga para toda la web.
//
// Sonido: si Memento está abierto y a la vista, la notificación va en silencio
// y la página toca el sonido de Memento (src/lib/avisos.js). Si no, suena la del
// sistema, salvo que el usuario haya silenciado los recordatorios con la campana.
//
// Cartel: si llega un aviso con la misma etiqueta que otro que sigue en el
// centro de notificaciones, el navegador lo sustituye sin enseñar el cartel.
// Con renotify: true el aviso vuelve a mostrarse como nuevo.

self.addEventListener('push', function (evento) {
    let aviso = {};
    try {
        aviso = evento.data ? evento.data.json() : {};
    } catch (error) {
        aviso = { cuerpo: evento.data ? evento.data.text() : '' };
    }

    evento.waitUntil((async function () {
        const ventanas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        const aLaVista = ventanas.some(function (ventana) {
            return ventana.visibilityState === 'visible';
        });
        if (aLaVista && aviso.sonido) {
            ventanas.forEach(function (ventana) {
                ventana.postMessage({ tipo: 'memento-sonar' });
            });
        }
        await self.registration.showNotification(aviso.titulo || 'Memento', {
            body: aviso.cuerpo || '',
            tag: aviso.etiqueta,
            renotify: Boolean(aviso.etiqueta),
            data: { url: aviso.url || '/' },
            silent: aLaVista || !aviso.sonido
        });
    })());
});

// Al pulsar la notificación: se va a una ventana de Memento ya abierta o se abre una.
self.addEventListener('notificationclick', function (evento) {
    evento.notification.close();
    const url = (evento.notification.data && evento.notification.data.url) || '/';
    evento.waitUntil((async function () {
        const ventanas = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
        for (const ventana of ventanas) {
            if ('focus' in ventana) {
                if ('navigate' in ventana) {
                    await ventana.navigate(url).catch(function () {});
                }
                return ventana.focus();
            }
        }
        return self.clients.openWindow(url);
    })());
});
