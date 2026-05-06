sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel"
], function (Controller, JSONModel) {
	"use strict";

	return Controller.extend("Z525.Z525_PM_SPUR.controller.ObjPage", {
		onInit: function () {
			this.getView().setModel(this.getOwnerComponent().getModel("objmodel"), "detpage");
			var oRouter = this.getOwnerComponent().getRouter();
			oRouter.getRoute("TargetObjPg").attachPatternMatched(this._onEquipMatched, this);
		
		},
		_onEquipMatched: function(oEvent) {
			//sap.ui.core.BusyIndicator.hide();
			var selModel = this.getOwnerComponent().getModel("selmodel");
			this.getView().setModel(selModel,"selmodel");
		    var plant = this.getView().byId("plant");
			var mat = this.getView().byId("mat");
		    plant.setText(selModel.oData.Plant);
		    mat.setText(selModel.oData.Mat);
		    this.getDetaisPage();
		},
		
	    getDetaisPage: function () {
	    	    var aFilters = []; 
				var oView = this.getView();
				var selModel= this.getView().getModel("selmodel");
				var oModel= this.getOwnerComponent().getModel();
				var that = this;
				aFilters.push(new sap.ui.model.Filter("Plant", "EQ", selModel.oData.Plant));
				aFilters.push(new sap.ui.model.Filter("Material", "EQ", selModel.oData.Mat));
				oModel.read("/Object_pageSet", {
					method: "GET",
					filters: aFilters,
					success: function (response) {
						sap.ui.core.BusyIndicator.hide();
						var jsonModel = new sap.ui.model.json.JSONModel();
						jsonModel.setData({
							ObjPage: response.results
						});
						oView.setModel(jsonModel, "detpage");
					
					},
					error: function (oError) {
						sap.ui.core.BusyIndicator.hide();
						if (oError.name) {
							sap.m.MessageBox.show(oError.name, sap.m.MessageBox.Icon.ERROR);
						} else {
							var obj = JSON.parse(oError.responseText);
							sap.m.MessageBox.show(obj.error.message.value, sap.m.MessageBox.Icon.ERROR);
						}
					}
				});

			},
		onNavBack: function (oEvt) {
			var oRouter = sap.ui.core.UIComponent.getRouterFor(this);
			oRouter.navTo("TargetMainPage");
		},
		onUpdateFinishedEquip: function (oEvent) {
			// build filter array
			var aFilter = [];
			aFilter.push(new sap.ui.model.Filter("Indicat", sap.ui.model.FilterOperator.Contains, "E"));
			var oList = this.getView().byId("equiptable");
			var oBinding = oList.getBinding("items");
			oBinding.filter(aFilter);
		},

		onUpdateFinishedFL: function (oEvent) {
			// build filter array
			var aFilter = [];
			aFilter.push(new sap.ui.model.Filter("Indicat", sap.ui.model.FilterOperator.Contains, "F"));
			var oList = this.getView().byId("funloctable");
			var oBinding = oList.getBinding("items");
			oBinding.filter(aFilter);
		},

	});
});