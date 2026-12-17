import { onRequest as __area___path___js_onRequest } from "/workspace/G/functions/area/[[path]].js"
import { onRequest as __jobs___path___js_onRequest } from "/workspace/G/functions/jobs/[[path]].js"
import { onRequest as __s___path___js_onRequest } from "/workspace/G/functions/s/[[path]].js"
import { onRequest as __store_data___path___js_onRequest } from "/workspace/G/functions/store-data/[[path]].js"
import { onRequest as __store_icon___path___js_onRequest } from "/workspace/G/functions/store-icon/[[path]].js"
import { onRequest as __store_manifest___path___js_onRequest } from "/workspace/G/functions/store-manifest/[[path]].js"
import { onRequest as __sitemap_xml_js_onRequest } from "/workspace/G/functions/sitemap.xml.js"

export const routes = [
    {
      routePath: "/area/:path*",
      mountPath: "/area",
      method: "",
      middlewares: [],
      modules: [__area___path___js_onRequest],
    },
  {
      routePath: "/jobs/:path*",
      mountPath: "/jobs",
      method: "",
      middlewares: [],
      modules: [__jobs___path___js_onRequest],
    },
  {
      routePath: "/s/:path*",
      mountPath: "/s",
      method: "",
      middlewares: [],
      modules: [__s___path___js_onRequest],
    },
  {
      routePath: "/store-data/:path*",
      mountPath: "/store-data",
      method: "",
      middlewares: [],
      modules: [__store_data___path___js_onRequest],
    },
  {
      routePath: "/store-icon/:path*",
      mountPath: "/store-icon",
      method: "",
      middlewares: [],
      modules: [__store_icon___path___js_onRequest],
    },
  {
      routePath: "/store-manifest/:path*",
      mountPath: "/store-manifest",
      method: "",
      middlewares: [],
      modules: [__store_manifest___path___js_onRequest],
    },
  {
      routePath: "/sitemap.xml",
      mountPath: "/",
      method: "",
      middlewares: [],
      modules: [__sitemap_xml_js_onRequest],
    },
  ]