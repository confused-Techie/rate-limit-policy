
start
  = RateLimitPolicy

 RateLimitPolicy
   = QuotaPolicyItem|.., ","|

 QuotaPolicyItem
   = '"' policyName:policy '"' params:params*
   {
   	return { name: policyName.join(""), parameters: params};
   }

 policy
   = [a-z]+

 params
  // We liberally match the value, since it could contain partiion key data or who knows what in the future
  = ";" key:[a-z-]+ "=" value: [^,;]+
  {
   return { key: key.join(""), value: value.join("") };
  }
