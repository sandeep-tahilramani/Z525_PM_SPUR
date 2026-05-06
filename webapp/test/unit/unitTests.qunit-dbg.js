/* global QUnit */
QUnit.config.autostart = false;

sap.ui.getCore().attachInit(function () {
	"use strict";

	sap.ui.require([
		"Z525/Z525_PM_SPUR/test/unit/AllTests"
	], function () {
		QUnit.start();
	});
});