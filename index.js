const parser = require("./parser.js");

// Can't decide what's more proper in a library like this
const INCLUDE_DEFAULT_PARAMETERS = false;

const kebabToCamel = str => str.replace(/-./g, x=>x[1].toUpperCase());
const camelToKebab = str => str.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();

module.exports = {
  format: (policies) => {
    if (!Array.isArray(policies)) {
      policies = [policies];
    }

    let outStr = '';

    for (let i = 0; i < policies.length; i++) {
      outStr += `"${policies[i].identifier}"`;
      for (const key in policies[i]) {
        switch(key) {
          case "identifier":
            // Already handled above, as it has to be first
            break;
          case "quota":
            outStr += `;q=${policies[i].quota}`;
            break;
          case "quotaUnits":
            outStr += `;qu="${policies[i].quotaUnits}"`;
            break;
          case "window":
            outStr += `;w=${policies[i].window}`;
            break;
          case "partitionKey":
            outStr += `;pk=${policies[i].partitionKey}`;
            break;
          default:
            outStr += `;${camelToKebab(key)}=${policies[i][key]}`;
            break;
        }
      }

      if (!policies[i].quotaUnits && INCLUDE_DEFAULT_PARAMETERS) {
        outStr += `;qu="requests"`
      }

      if (i !== policies.length - 1) {
        // If we are not on the last provided policy
        outStr += ",";
      }
    }

    return outStr;
  },
  parse: (str) => {
    if (typeof str !== "string") {
      throw new TypeError(`Invalid RateLimit-Policy: '${str}' is not a string`);
    }

    let parsed;
    try {
      parsed = parser.parse(str);
    } catch(err) {
      throw new TypeError(`Unable to parse RateLimit-Policy: '${err.toString()}'`);
    }

    const output = [];

    for (const policy of parsed) {
      let obj = {};
      obj.identifier = policy.name;
      for (const param of policy.parameters) {
        switch(param.key) {
          case "q":
            // Quota measured in Quota Units (NUMBER)
            obj.quota = Number(param.value);
            break;
          case "qu":
            // Quota Units associated to the "q" parameter.
            // Quota Units are enclosed in '"'
            obj.quotaUnits = param.value.replace(/"/g, "");
            break;
          case "w":
            // Time Window
            obj.window = Number(param.value);
            break;
          case "pk":
            // Partition Key
            obj.partitionKey = param.value;
            break;
          default:
            obj[kebabToCamel(param.key)] = param.value;
            break;
        }
      }

      // Check for required parameters
      if (!obj.quota) {
        throw new TypeError("Invalid RateLimit-Policy: Missing required Quota Value");
      }

      // Check for default values
      if (!obj.quotaUnits && INCLUDE_DEFAULT_PARAMETERS) {
        obj.quotaUnits = "requests";
      }

      output.push(obj);
    }

    return output;
  },
  test: (str) => {
    try {
      module.exports.parse(str);
      return true;
    } catch(err) {
      return false;
    }
  }
};
