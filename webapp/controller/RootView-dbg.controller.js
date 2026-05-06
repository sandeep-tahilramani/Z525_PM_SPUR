sap.ui.define([
	"sap/ui/core/mvc/Controller"
], function (Controller) {
	"use strict";

	return Controller.extend("Z525.Z525_PM_SPUR.controller.RootView", {
		onInit: function () {

		},
		onAfterRendering: function() {
			var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
			oRouter.navTo("TargetMainPage");
		}
	});
});