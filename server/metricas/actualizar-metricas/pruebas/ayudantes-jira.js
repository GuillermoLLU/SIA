export const configuracionDeJira = () => ({ baseUrl: 'https://jira.example.com/jira/', token: 'tok' });

export const fetchFalso = (known, status = 200, moved = {}) => {
  const urls = [];
  const fn = async (url, { headers }) => {
    urls.push({ url, auth: headers.Authorization });
    const single = /\/issue\/([^?]+)/.exec(url);
    if (single) {
      const k = moved[decodeURIComponent(single[1])] || decodeURIComponent(single[1]);
      return known[k] ? { ok: true, status: 200, json: async () => ({ key: k, fields: known[k], changelog: url.includes('expand=changelog') ? known[k].changelog : undefined }) } : { ok: false, status: 404, json: async () => ({}) };
    }
    const keys = decodeURIComponent(new URL(url).searchParams.get('jql')).match(/\(([^)]*)\)/)[1].split(',').map((k) => moved[k] || k);
    const issues = keys.filter((k) => known[k]).map((k) => ({ key: k, fields: known[k], changelog: url.includes('expand=changelog') ? known[k].changelog : undefined }));
    return { ok: status === 200, status, json: async () => ({ issues }) };
  };
  fn.urls = urls;
  return fn;
};
