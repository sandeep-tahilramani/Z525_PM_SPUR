sap.ui.define([
	"sap/ui/core/mvc/Controller",
	"sap/ui/model/json/JSONModel",
	"sap/ui/export/Spreadsheet",
	"sap/ui/export/library"
], function (Controller, JSONModel, Spreadsheet, exportLibrary) {
	"use strict";

	return Controller.extend("Z525.Z525_PM_SPUR.controller.MainPage", {
		onInit: function () {
			//this.oRouter = this.getOwnerComponent().getRouter();
			//this.executeModel();
			//this.getView().setModel(this.getOwnerComponent().getModel("mymodel"), "equipment");
			//	this.getView().setModel(this.getOwnerComponent().getModel("MasterModel")); 
			//var oTable = this.getView().byId("productsTable");
			//oTable.setModel(EquipModel);
		},

		onFilterChange: function (oEvent) {

			var oSmartFilterBar = oEvent.getSource();
			var matnr = oSmartFilterBar.getControlByKey("Material");
			var matgrp = oSmartFilterBar.getControlByKey("MatGroup");
			matnr.attachChange(function () {
				matnr.setValueState("None");
				if (matnr.getValue() || matnr.getTokens().length > 0) {
					matgrp.setEnabled(false);
					matnr.setEnabled(true);
				} else {
					matgrp.setEnabled(true);
					matnr.setEnabled(true);
				}
			});
			matgrp.attachChange(function () {
				matgrp.setValueState("None");
				if (matgrp.getValue() ||  matgrp.getTokens().length > 0) {
					matgrp.setEnabled(true);
					matnr.setEnabled(false);
				} else {
					matgrp.setEnabled(true);
					matnr.setEnabled(true);
				}
			});

		},

		onAfterRendering: function () {
			var oSmartFilterBar = this.getView().byId("smartFilterBar");
			oSmartFilterBar._sMandatoryErrorMessage = "Please Enter Plant";
		},

		onListItemPress: function (oEvent) {
			var oRouter = this.getOwnerComponent().getRouter();
			var selPath = oEvent.getSource().getBindingContextPath();
			var selEle = selPath.split("/").slice(-1).pop();
			var selModel = this.getOwnerComponent().getModel("selmodel");
			var selectedRow = this.getView().byId("mainTable").getModel().getProperty(selPath);
			selModel.setData({
				"Mat": selectedRow.Material,
				"Plant": selectedRow.Plant
			});
			//sap.ui.core.BusyIndicator.show();  
			oRouter.navTo("TargetObjPg", {
				selitem: selEle
			});
		},

		onUpdateFinishedEquip: function (oEvent) {
			sap.ui.core.BusyIndicator.hide();
			var oTable = this.getView().byId("mainTable");
			var oBinding = oTable.getBinding("items");
			var count = oBinding.getLength();
			var tabTitle = this.getView().byId("tabtitle");
			tabTitle.setText("Items(" + count + ")");
		},

		getFilterArray: function () {
			var aFilters = [];
			var oSmartFilterBar = this.getView().byId("smartFilterBar");
			var plant = oSmartFilterBar.getControlByKey("Plant");
			var material = oSmartFilterBar.getControlByKey("Material");
			var matGrp = oSmartFilterBar.getControlByKey("MatGroup");

			var plantTokens = plant.getTokens();
			var matGrpTokens = matGrp.getTokens();
			var matTokens = material.getTokens();
			$.each(plantTokens, function (idx, token) {
				var searchToken = token.getText();
				if (searchToken.indexOf("=") != -1) {
					searchToken = token.getText().substring(1);
				}
				aFilters.push(new sap.ui.model.Filter("Plant", "EQ", searchToken));
			});
			$.each(matGrpTokens, function (idx, token) {
				var searchToken = token.getText();
				if (searchToken.indexOf("=") != -1) {
					searchToken = token.getText().substring(1);
				}
				aFilters.push(new sap.ui.model.Filter("MatGroup", "EQ", searchToken));
			});
			$.each(matTokens, function (idx, token) {
				var searchToken = token.getText();
				if (searchToken.indexOf("=") != -1) {
					searchToken = token.getText().substring(1);
				}
				aFilters.push(new sap.ui.model.Filter("Material", "EQ", searchToken));
			});
			if (plant.getValue()) {
				aFilters.push(new sap.ui.model.Filter("Plant", "EQ", plant.getValue()));
			}
			if (matGrp.getValue()) {
				aFilters.push(new sap.ui.model.Filter("MatGroup", "EQ", matGrp.getValue()));
			}
			if (material.getValue()) {
				aFilters.push(new sap.ui.model.Filter("Material", "EQ", material.getValue()));
			}
			return aFilters;
		},

		executeModel: function () {
			var aFilters = this.getFilterArray();
			var oView = this.getView();
			var oTable = oView.byId("mainTable");
			//var oBinding = oTable.getBinding("items");
			this.oTemplate = oView.byId('colsList');
			oTable.bindItems({
				path: "/Main_PageSet",
				template: this.oTemplate,
				filters: aFilters
			});
		},

		onFilter: function (oEvent) {
			var oSmartFilterBar = oEvent.getSource();
			var matnr = oSmartFilterBar.getControlByKey("Material");
			var matgrp = oSmartFilterBar.getControlByKey("MatGroup");
			var plant = oSmartFilterBar.getControlByKey("Plant");
			oSmartFilterBar._sMandatoryErrorMessage = "Please Enter Plant";
			if (plant.getValue().length > 0 || plant.getTokens().length > 0) {
				//	sap.m.MessageBox.show("Please Enter Plant", sap.m.MessageBox.Icon.ERROR);
			}

			if ((matnr.getValue().length > 0 || matnr.getTokens().length > 0) || (matgrp.getValue().length > 0 || matgrp.getTokens().length > 0)) {
				sap.ui.core.BusyIndicator.show();
				this.executeModel();
			} else {
				sap.m.MessageBox.show("Please enter either Material or Material Group", sap.m.MessageBox.Icon.ERROR);
			}
		},
		getExcelData: function () {
			var oView = this.getView();
			var aFilters = this.getFilterArray();
			var masterModel = this.getOwnerComponent().getModel();
			var that = this;
			sap.ui.core.BusyIndicator.show();
			masterModel.read("/DownlaodSet", {
				method: "GET",
				filters: aFilters,
				success: function (response) {
					sap.ui.core.BusyIndicator.hide();
					var jsonModel = new sap.ui.model.json.JSONModel();
					jsonModel.setData({
						excelSet: response.results
					});
					oView.setModel(jsonModel, "ExcelModel");
					var excelSet = jsonModel.oData.excelSet;
					that.onExport();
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

		//Export to Excel
		createColumnConfig: function () {
			return [{
				label: 'Material',
				property: 'Material',
				width: '10'
			}, {
				label: 'Mat Desc',
				property: 'MatDesc',
				width: '25'
			}, {
				label: 'Old Mat No',
				property: 'OldMaterial',
				width: '10'
			}, {
				label: 'Material Group',
				property: 'MatGroup',
			}, {
				label: 'MFR Part No',
				property: 'Mpn',
			}, {
				label: 'Plant',
				property: 'Plant',
				width: '5'
			}, {
				label: 'Stock',
				property: 'Stock',
				width: '7',
				type: "number",
				textAlign: "right"
			}, {
				label: 'Total Value',
				property: 'StockValue',
				width: '10',
				type: "number",
				scale: 2,
				textAlign: "right"
			}, {
				label: 'Equipment',
				property: 'EquipYesNo',
				width: '3'
			}, {
				label: "Functional Loc",
				property: 'FunctionalYesNo',
				width: '3'
			}, {
				label: "Indicator",
				property: 'Indicat',
				width: '5'
			}, {
				label: "Material No",
				property: 'EqFlNo',
				width: '10'
			}, {
				label: 'Description',
				property: 'Description',
				width: '15'
			}];
		},
		onExport: function () {
			var aCols, qInfoData, oSettings, oSheet;
			aCols = this.createColumnConfig();
			qInfoData = this.getView().getModel("ExcelModel").getProperty('/excelSet');
			oSettings = {
				workbook: {
					columns: aCols
				},
				dataSource: qInfoData,
				fileName: 'SparePart Report.xlsx',
			};
			oSheet = new Spreadsheet(oSettings);
			oSheet.build()
				.then(function () {
					sap.m.MessageToast.show('Spreadsheet export has finished');
				})
				.finally(oSheet.destroy);
		}

	});
});