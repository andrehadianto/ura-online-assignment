import type FeatureLayerView from "@arcgis/core/views/layers/FeatureLayerView";
import type { ArcgisMapCustomEvent } from "@arcgis/map-components";
import type { ArcgisFeatureTable } from "@arcgis/map-components/components/arcgis-feature-table";

import { whenOnce } from "@arcgis/core/core/reactiveUtils";
import FeatureLayer from "@arcgis/core/layers/FeatureLayer";
import { useCallback, useEffect, useRef, useState } from "react";

import { useConfigs } from "@/common/hooks/api/useConfigs";
import { Configuration } from "@/common/schemas/configs";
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
  const [layerView, setLayerView] = useState<FeatureLayerView | null>(null);

  const { data: configs } = useConfigs();
  // Used on start, and whenever the active config disappears (deleted, unpublished).
  const fallback = configs.find((c) => c.isDefault) ?? configs[0];
  const [activeId, setActiveId] = useState(() => fallback?.id);
  const active = configs.find((c) => c.id === activeId) ?? fallback;
  const [draft, setDraft] = useState<Configuration | null>(null); // unsaved edits from the editor

  useEffect(() => {
    if (layer && tableRef.current && active)
      configure(layer, tableRef.current, draft ?? active.config);
  }, [layer, active, draft]);

  const handlePreview = useCallback(
    async (config: Configuration | null) => {
      setDraft(config);
      if (!layerView) return;
      // ponytail: waits up to 1s for the redraw to start, since an unchanged config never starts one
      await Promise.race([
        whenOnce(() => layerView.updating),
        new Promise((resolve) => setTimeout(resolve, 1000)),
      ]);
      await whenOnce(() => !layerView.updating);
    },
    [layerView],
  );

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
      view?.whenLayerView(layer).then(setLayerView);
    });
  }, []);

  return (
    <div className="flex h-screen w-screen">
      <Sidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((prev) => !prev)}
        configs={configs}
        activeId={active?.id}
        onSelect={(id) => {
          setActiveId(id);
          setDraft(null);
        }}
        onPreview={handlePreview}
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
