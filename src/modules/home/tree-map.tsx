import type { ArcgisMapCustomEvent } from "@arcgis/map-components";
import type { ArcgisFeatureTable } from "@arcgis/map-components/components/arcgis-feature-table";

import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import { useCallback, useRef, useState } from "react";

import { LANDSCAPE_TREE_FIELDS, LandscapeTreeField } from "@/common/constants/constants";
import { Configuration, configure } from "@/libs/arcgis/configuration";
import Sidebar from "@/modules/home/sidebar";

import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-legend";
import "@arcgis/map-components/components/arcgis-feature-table";
import "@arcgis/map-components/components/arcgis-expand";

// This is a REST API - you can open this url on the browser to see the available fields in the layer
const FEATURE_LAYER_URL =
  "https://services.arcgis.com/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Landscape_Trees/FeatureServer/0";

// SAMPLE CONFIG
const CONFIG: Configuration = {
  symbolConfig: {
    color: {
      field: "Leaf_Area",
      stops: [
        { value: 10, color: "#ffffff" },
        { value: 40000, color: "#00fd00" },
      ],
    },
    size: {
      field: "Leaf_Bmass",
      stops: [
        { value: 0, size: 5 },
        { value: 700, size: 40 },
      ],
    },
  },
  tableConfig: {
    columns: Object.keys(LANDSCAPE_TREE_FIELDS) as LandscapeTreeField[],
  },
};

/**
 * Sample usage of the configure function:
 *
 * if (layer && tableRef.current) {
 *   configure(layer, tableRef.current, newConfig);
 * }
 */
export default function TreeMap() {
  const [collapsed, setCollapsed] = useState(false);
  const [layer, setLayer] = useState<FeatureLayer | null>(null);
  const tableRef = useRef<ArcgisFeatureTable | null>(null);
  const handleReady = useCallback((event: ArcgisMapCustomEvent<void>) => {
    const view = event.target.view;

    const layer = new FeatureLayer({
      url: FEATURE_LAYER_URL,
      outFields: ["*"],
      popupTemplate: {
        title: "{Cmn_Name} (Tree {Tree_ID})",
        content: [
          {
            type: "fields",
            fieldInfos: [
              { fieldName: "Sci_Name", label: "Scientific name" },
              { fieldName: "Status", label: "Status" },
              { fieldName: "Condition", label: "Condition" },
              { fieldName: "Height", label: "Height (ft)" },
              { fieldName: "Native", label: "Native" },
              { fieldName: "Land_Use", label: "Land use" },
            ],
          },
        ],
      },
    });

    view?.map?.add(layer);
    layer.when(() => {
      if (layer.fullExtent) view?.goTo(layer.fullExtent).catch(() => {});
      setLayer(layer);
    });
  }, []);

  const handleTableRef = useCallback(
    (el: ArcgisFeatureTable | null) => {
      if (!el || !layer) return;
      tableRef.current = el;
      configure(layer, el, CONFIG);
    },
    [layer],
  );

  return (
    <div className="flex h-screen w-screen">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((prev) => !prev)} />
      <main className="flex min-w-0 flex-1 flex-col">
        <arcgis-map
          id="map"
          basemap="topo-vector"
          onarcgisViewReadyChange={handleReady}
          className="min-h-0 flex-1"
        >
          <arcgis-expand slot="bottom-left" expanded>
            <arcgis-legend />
          </arcgis-expand>
        </arcgis-map>
        {layer && (
          <arcgis-feature-table
            ref={handleTableRef}
            referenceElement="map"
            layer={layer}
            className="h-[40vh]"
          />
        )}
      </main>
    </div>
  );
}
