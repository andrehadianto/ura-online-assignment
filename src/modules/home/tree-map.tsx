import type { ArcgisMapCustomEvent } from "@arcgis/map-components";
import type { ArcgisFeatureTable } from "@arcgis/map-components/components/arcgis-feature-table";

import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import { useCallback, useEffect, useRef, useState } from "react";

import { useConfigs } from "@/common/hooks/api/useConfigs";
import { configure } from "@/libs/arcgis/configuration";
import { FEATURE_LAYER_URL } from "@/libs/arcgis/constants";
import Sidebar from "@/modules/home/sidebar";

import "@arcgis/map-components/components/arcgis-map";
import "@arcgis/map-components/components/arcgis-legend";
import "@arcgis/map-components/components/arcgis-feature-table";
import "@arcgis/map-components/components/arcgis-expand";

/**
 * Sample usage of the configure function:
 *
 * if (layer && tableRef.current) {
 *   configure(layer, tableRef.current, newConfig);
 * }
 */
export default function TreeMap() {
  const tableRef = useRef<ArcgisFeatureTable | null>(null);

  const [collapsed, setCollapsed] = useState(false);
  const [layer, setLayer] = useState<FeatureLayer | null>(null);

  const { data: configs } = useConfigs();
  const [activeId, setActiveId] = useState(
    () => configs.find((c) => c.kind === "standard")?.id ?? configs[0]?.id,
  );
  const active = configs.find((c) => c.id === activeId);

  useEffect(() => {
    if (layer && tableRef.current && active) configure(layer, tableRef.current, active.config);
  }, [layer, active]);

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

  return (
    <div className="flex h-screen w-screen">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((prev) => !prev)}
        configs={configs}
        activeId={activeId}
        onSelect={setActiveId}
      />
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
            ref={tableRef}
            referenceElement="map"
            layer={layer}
            className="h-[40vh]"
          />
        )}
      </main>
    </div>
  );
}
