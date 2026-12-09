// This is a REST API - you can open this url on the browser to see the available fields in the layer
export const FEATURE_LAYER_URL =
  "https://services.arcgis.com/V6ZHFr6zdgNZuVG0/arcgis/rest/services/Landscape_Trees/FeatureServer/0";

// Middle of the layer's extent (all trees sit within ~1 km of it). Zoom 16 fits them in the map pane.
export const TREES_CENTER: [longitude: number, latitude: number] = [-82.4411, 35.6122];
export const TREES_ZOOM = 16;

import type { FieldType } from "@arcgis/core/portal/jsonTypes";

// Source: Landscape_Trees/FeatureServer/0?f=json (fields[].name -> fields[].type)
export const LANDSCAPE_TREE_FIELDS = {
  FID: "esriFieldTypeOID",
  Tree_ID: "esriFieldTypeInteger",
  Collected: "esriFieldTypeDate",
  Crew: "esriFieldTypeString",
  Status: "esriFieldTypeString",
  Spp_Code: "esriFieldTypeString",
  Land_Use: "esriFieldTypeString",
  Ht_DBH_ft: "esriFieldTypeDouble",
  DBH1: "esriFieldTypeInteger",
  DBH2: "esriFieldTypeInteger",
  DBH3: "esriFieldTypeInteger",
  DBH4: "esriFieldTypeInteger",
  DBH5: "esriFieldTypeInteger",
  DBH6: "esriFieldTypeString",
  Height: "esriFieldTypeInteger",
  Live_Top: "esriFieldTypeInteger",
  Crown_Base: "esriFieldTypeInteger",
  Width_NS: "esriFieldTypeInteger",
  Width_EW: "esriFieldTypeInteger",
  Cn_Missing: "esriFieldTypeInteger",
  Cn_DieBack: "esriFieldTypeInteger",
  CLE: "esriFieldTypeInteger",
  Tree_Site: "esriFieldTypeString",
  Tree_Age: "esriFieldTypeString",
  Notes: "esriFieldTypeString",
  Cmn_Name: "esriFieldTypeString",
  Sci_Name: "esriFieldTypeString",
  GroundArea: "esriFieldTypeInteger",
  Condition: "esriFieldTypeString",
  Leaf_Area: "esriFieldTypeInteger",
  Leaf_Bmass: "esriFieldTypeInteger",
  LAI: "esriFieldTypeDouble",
  C_Storage: "esriFieldTypeInteger",
  C_Seq: "esriFieldTypeInteger",
  S_Value: "esriFieldTypeString",
  Street: "esriFieldTypeString",
  Native: "esriFieldTypeString",
  CO_Rmvd: "esriFieldTypeDouble",
  O3_Rmvd: "esriFieldTypeDouble",
  NO2_Rmvd: "esriFieldTypeDouble",
  PM10_Rmvd: "esriFieldTypeDouble",
  SO2_Rmvd: "esriFieldTypeDouble",
  PM2p5_Rmvd: "esriFieldTypeDouble",
  CO_RVlu: "esriFieldTypeDouble",
  O3_Rvlu: "esriFieldTypeDouble",
  NO2_Rvlu: "esriFieldTypeDouble",
  PM10_Rvlu: "esriFieldTypeDouble",
  SO2_Rvlu: "esriFieldTypeInteger",
  PM2p5_RVlu: "esriFieldTypeDouble",
  Isoprene_E: "esriFieldTypeDouble",
  Monoterp_E: "esriFieldTypeDouble",
  Vocs_E: "esriFieldTypeDouble",
  Dedication: "esriFieldTypeString",
  Longitude: "esriFieldTypeDouble",
  Latitude: "esriFieldTypeDouble",
  Crown_Height: "esriFieldTypeDouble",
} as const satisfies Record<string, FieldType>;
