(function (global) {
    'use strict';

    var LONGITUD_MAXIMA_NOMBRE = 120;
    var CAMPO_COMPROBANTE = /^(?:pdf|xml)_pt_\d+\[\]$/i;
    var EXTENSION_PERMITIDA = /\.((?:pdf|xml))$/i;

    function nombreArchivoSeguro(nombreOriginal) {
        var nombre = String(nombreOriginal || '').replace(/\\/g, '/').split('/').pop();
        var coincidenciaExtension = nombre.match(EXTENSION_PERMITIDA);

        if (!coincidenciaExtension) {
            return null;
        }

        var extension = coincidenciaExtension[1].toLowerCase();
        var base = nombre.slice(0, -coincidenciaExtension[0].length);

        if (typeof base.normalize === 'function') {
            base = base.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        }

        base = base
            .replace(/[^A-Za-z0-9_-]+/g, '_')
            .replace(/_+/g, '_')
            .replace(/^[_-]+|[_-]+$/g, '');

        if (!base) {
            base = 'archivo';
        }

        var longitudBase = LONGITUD_MAXIMA_NOMBRE - extension.length - 1;
        base = base.slice(0, longitudBase).replace(/[_-]+$/g, '') || 'archivo';

        return base + '.' + extension;
    }

    function esArchivo(valor) {
        return typeof global.File !== 'undefined' && valor instanceof global.File;
    }

    function crearFormDataSeguro(formularioOFormData) {
        var original = formularioOFormData instanceof global.FormData
            ? formularioOFormData
            : new global.FormData(formularioOFormData);
        var seguro = new global.FormData();

        original.forEach(function (valor, nombreCampo) {
            if (esArchivo(valor) && valor.name && CAMPO_COMPROBANTE.test(nombreCampo)) {
                var nombreSeguro = nombreArchivoSeguro(valor.name);

                if (nombreSeguro) {
                    // Se conserva el mismo objeto File; sólo cambia el nombre del multipart.
                    seguro.append(nombreCampo, valor, nombreSeguro);
                    return;
                }
            }

            seguro.append(nombreCampo, valor);
        });

        return seguro;
    }

    global.SusiFormDataSeguro = {
        crear: crearFormDataSeguro,
        normalizarNombre: nombreArchivoSeguro
    };
}(window));
