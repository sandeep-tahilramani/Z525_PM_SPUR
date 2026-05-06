sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/Device",
	"Z525/Z525_PM_SPUR/model/models"
], function (UIComponent, Device, models) {
	"use strict";

	return UIComponent.extend("Z525.Z525_PM_SPUR.Component", {

		metadata: {
			manifest: "json"
		},

		/**
		 * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
		 * @public
		 * @override
		 */
		init: function () {
			// call the base component's init function
			UIComponent.prototype.init.apply(this, arguments);

			// enable routing
			this.getRouter().initialize();

			// set the device model
			this.setModel(models.createDeviceModel(), "device");
			// selection data
		    var selModel = new sap.ui.model.json.JSONModel();
		    this.setModel(selModel, "selmodel");
		}
	});
});