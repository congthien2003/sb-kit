import assert from "node:assert/strict";

import { serializeJsonLd } from "../src/lib/json-ld.ts";

const hostile = serializeJsonLd({ a: "</script><b>" });
assert.equal(hostile, '{"a":"\\u003c/script>\\u003cb>"}');
assert.ok(!hostile.includes("<"), "serialized JSON-LD contains a raw <");
assert.deepEqual(JSON.parse(hostile), { a: "</script><b>" });

console.log("JSON-LD serialization checks passed");
