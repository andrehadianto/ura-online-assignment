import type { ColorVariableProperties } from "@arcgis/core/renderers/visualVariables/ColorVariable";
import type { SizeVariableProperties } from "@arcgis/core/renderers/visualVariables/SizeVariable";

import Collection from "@arcgis/core/core/Collection";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import SimpleRenderer from "@arcgis/core/renderers/SimpleRenderer";
import SimpleMarkerSymbol from "@arcgis/core/symbols/SimpleMarkerSymbol";
import FieldColumnTemplate from "@arcgis/core/widgets/FeatureTable/support/FieldColumnTemplate";
import TableTemplate from "@arcgis/core/widgets/FeatureTable/support/TableTemplate";

import { Configuration } from "@/common/schemas/configs";

export const configure = (
  layer: FeatureLayer,
  table: HTMLArcgisFeatureTableElement,
  config: Configuration,
) => {
  const { symbolConfig, tableConfig } = config;

  const visualVariables: Array<
    (SizeVariableProperties & { type: "size" }) | (ColorVariableProperties & { type: "color" })
  > = [];
  if (symbolConfig.size) {
    visualVariables.push({
      type: "size",
      field: symbolConfig.size.field,
      stops: symbolConfig.size.stops,
    });
  }
  if (symbolConfig.color) {
    visualVariables.push({
      type: "color",
      field: symbolConfig.color.field,
      stops: symbolConfig.color.stops,
    });
  }

  // One symbol for every tree; colour/size come from the visual variables.
  // Was a UniqueValueRenderer with no values, which put every tree under "others" in the legend.
  layer.renderer = new SimpleRenderer({
    label: "Tree",
    symbol: new SimpleMarkerSymbol({
      color: "#2b8a3e",
      size: 6,
      outline: { color: "white", width: 0.5 },
    }),
    visualVariables,
  });

  table.tableTemplate = new TableTemplate({
    columnTemplates: tableConfig.columns.map(
      (fieldName) => new FieldColumnTemplate({ fieldName, visible: true }),
    ),
  });
  table.hiddenFields = new Collection<string>();
};
