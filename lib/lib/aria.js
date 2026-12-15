/** ARIA boolean attributes must be the strings "true"/"false": Solid removes false and writes true as "". */
export const aria = v => v === true ? 'true' : v === false ? 'false' : v;
