export type Device = {
  model: string;
  width: number;
  height: number;
  generation: string;
  year: number;
  note?: string;
};

/**
 * Native screen resolutions for Nokia Symbian S60 / Symbian^3 devices.
 * Dimensions match the physical panel orientation.
 * Dual-screen devices (E90) are listed as two entries.
 */
export const DEVICES: Device[] = [
  // S60 1st Edition
  { model: 'Nokia 7650', width: 176, height: 208, generation: 'S60 1st Edition', year: 2002 },
  { model: 'Nokia 3650', width: 176, height: 208, generation: 'S60 1st Edition', year: 2003 },
  { model: 'Nokia 3600', width: 176, height: 208, generation: 'S60 1st Edition', year: 2003 },
  { model: 'Nokia 3620', width: 176, height: 208, generation: 'S60 1st Edition', year: 2003 },
  { model: 'Nokia 3660', width: 176, height: 208, generation: 'S60 1st Edition', year: 2003 },
  { model: 'Nokia N-Gage', width: 176, height: 208, generation: 'S60 1st Edition', year: 2003 },
  { model: 'Nokia N-Gage QD', width: 176, height: 208, generation: 'S60 1st Edition', year: 2004 },

  // S60 2nd Edition
  { model: 'Nokia 6600', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2004 },
  { model: 'Nokia 6620', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2004 },
  { model: 'Nokia 7610', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2004 },
  { model: 'Nokia 6670', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2004 },
  { model: 'Nokia 6260', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2004 },
  { model: 'Nokia 6630', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2004 },
  { model: 'Nokia 6680', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2005 },
  { model: 'Nokia 6681', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2005 },
  { model: 'Nokia 6682', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2005 },
  { model: 'Nokia 3230', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2005 },
  { model: 'Nokia N70', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2005 },
  { model: 'Nokia N72', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2006 },
  { model: 'Nokia N90', width: 352, height: 416, generation: 'S60 2nd Edition', year: 2005 },
  { model: 'Nokia N91', width: 176, height: 208, generation: 'S60 2nd Edition', year: 2006 },

  // S60 3rd Edition
  { model: 'Nokia 3250', width: 176, height: 208, generation: 'S60 3rd Edition', year: 2006 },
  { model: 'Nokia 5500 Sport', width: 208, height: 208, generation: 'S60 3rd Edition', year: 2006, note: 'Square screen' },
  { model: 'Nokia E50', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2006 },
  { model: 'Nokia E51', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia E60', width: 352, height: 416, generation: 'S60 3rd Edition', year: 2006 },
  { model: 'Nokia E61', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2006, note: 'Landscape' },
  { model: 'Nokia E61i', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2007, note: 'Landscape' },
  { model: 'Nokia E62', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2006, note: 'Landscape' },
  { model: 'Nokia E65', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia E66', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2008 },
  { model: 'Nokia E70', width: 352, height: 416, generation: 'S60 3rd Edition', year: 2006, note: 'Landscape' },
  { model: 'Nokia E71', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2008, note: 'Landscape' },
  { model: 'Nokia E72', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2009, note: 'Landscape' },
  { model: 'Nokia E75', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2009, note: 'Landscape' },
  { model: 'Nokia E90 (internal)', width: 800, height: 352, generation: 'S60 3rd Edition', year: 2007, note: 'Inner screen' },
  { model: 'Nokia E90 (external)', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007, note: 'Outer screen' },
  { model: 'Nokia N71', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2006, note: 'Landscape' },
  { model: 'Nokia N73', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2006 },
  { model: 'Nokia N75', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia N76', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia N77', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia N78', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2008 },
  { model: 'Nokia N79', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2008 },
  { model: 'Nokia N80', width: 352, height: 416, generation: 'S60 3rd Edition', year: 2006 },
  { model: 'Nokia N81', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia N81 8GB', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2008 },
  { model: 'Nokia N82', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia N85', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2008 },
  { model: 'Nokia N86 8MP', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2009 },
  { model: 'Nokia N92', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia N93', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2006 },
  { model: 'Nokia N93i', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia N95', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia N95 8GB', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia N96', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2008 },
  { model: 'Nokia 5700 XpressMusic', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia 6110 Navigator', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia 6120 classic', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia 6121 classic', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia 6124 classic', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2008 },
  { model: 'Nokia 6210 Navigator', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2008 },
  { model: 'Nokia 6220 classic', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2008 },
  { model: 'Nokia 6290', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2007 },
  { model: 'Nokia 6650 fold', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2008 },
  { model: 'Nokia 6700 slide', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2010 },
  { model: 'Nokia 6710 Navigator', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2009 },
  { model: 'Nokia 6720 classic', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2009 },
  { model: 'Nokia 6730 classic', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2009 },
  { model: 'Nokia 6788', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2009 },
  { model: 'Nokia 6790 slide', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2010 },
  { model: 'Nokia E52', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2009 },
  { model: 'Nokia E55', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2009 },
  { model: 'Nokia E5-00', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2010, note: 'Landscape' },
  { model: 'Nokia E73 Mode', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2010, note: 'Landscape' },
  { model: 'Nokia 6760 slide', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2009, note: 'Landscape' },
  { model: 'Nokia X5-01', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2010, note: 'Landscape' },
  { model: 'Nokia E63', width: 320, height: 240, generation: 'S60 3rd Edition', year: 2008, note: 'Landscape' },
  { model: 'Nokia 5320 XpressMusic', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2008 },
  { model: 'Nokia 5630 XpressMusic', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2009 },
  { model: 'Nokia 5730 XpressMusic', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2009 },
  { model: 'Nokia C5-00', width: 240, height: 320, generation: 'S60 3rd Edition', year: 2010 },

  // S60 5th Edition
  { model: 'Nokia 5800 XpressMusic', width: 360, height: 640, generation: 'S60 5th Edition', year: 2008 },
  { model: 'Nokia 5800 Navigation Edition', width: 360, height: 640, generation: 'S60 5th Edition', year: 2009 },
  { model: 'Nokia 5530 XpressMusic', width: 360, height: 640, generation: 'S60 5th Edition', year: 2009 },
  { model: 'Nokia 5230', width: 360, height: 640, generation: 'S60 5th Edition', year: 2009 },
  { model: 'Nokia 5232', width: 360, height: 640, generation: 'S60 5th Edition', year: 2010 },
  { model: 'Nokia 5233', width: 360, height: 640, generation: 'S60 5th Edition', year: 2010 },
  { model: 'Nokia 5235', width: 360, height: 640, generation: 'S60 5th Edition', year: 2010 },
  { model: 'Nokia 5250', width: 360, height: 640, generation: 'S60 5th Edition', year: 2010 },
  { model: 'Nokia 5228', width: 360, height: 640, generation: 'S60 5th Edition', year: 2010 },
  { model: 'Nokia X6', width: 360, height: 640, generation: 'S60 5th Edition', year: 2009 },
  { model: 'Nokia X6 8GB', width: 360, height: 640, generation: 'S60 5th Edition', year: 2010 },
  { model: 'Nokia N97', width: 360, height: 640, generation: 'S60 5th Edition', year: 2009 },
  { model: 'Nokia N97 mini', width: 360, height: 640, generation: 'S60 5th Edition', year: 2009 },
  { model: 'Nokia C6-00', width: 360, height: 640, generation: 'S60 5th Edition', year: 2010 },
  { model: 'Nokia C5-03', width: 360, height: 640, generation: 'S60 5th Edition', year: 2010 },
  { model: 'Nokia C5-04', width: 360, height: 640, generation: 'S60 5th Edition', year: 2011 },
  { model: 'Nokia C5-05', width: 360, height: 640, generation: 'S60 5th Edition', year: 2011 },
  { model: 'Nokia C5-06', width: 360, height: 640, generation: 'S60 5th Edition', year: 2011 },

  // Symbian^3 · Anna · Belle
  { model: 'Nokia N8', width: 360, height: 640, generation: 'Symbian^3', year: 2010 },
  { model: 'Nokia C7', width: 360, height: 640, generation: 'Symbian^3', year: 2010 },
  { model: 'Nokia C6-01', width: 360, height: 640, generation: 'Symbian^3', year: 2010 },
  { model: 'Nokia E7', width: 360, height: 640, generation: 'Symbian^3', year: 2011 },
  { model: 'Nokia X7', width: 360, height: 640, generation: 'Symbian Anna', year: 2011 },
  { model: 'Nokia 500', width: 360, height: 640, generation: 'Symbian Anna', year: 2011 },
  { model: 'Nokia 600', width: 360, height: 640, generation: 'Symbian Belle', year: 2011 },
  { model: 'Nokia 603', width: 360, height: 640, generation: 'Symbian Belle', year: 2011 },
  { model: 'Nokia 700', width: 360, height: 640, generation: 'Symbian Belle', year: 2011 },
  { model: 'Nokia 701', width: 360, height: 640, generation: 'Symbian Belle', year: 2011 },
  { model: 'Nokia 808 PureView', width: 360, height: 640, generation: 'Symbian Belle', year: 2012 },
  { model: 'Nokia Oro', width: 360, height: 640, generation: 'Symbian Anna', year: 2011 },
  { model: 'Nokia 801T', width: 360, height: 640, generation: 'Symbian Belle', year: 2012 },
  { model: 'Nokia T7', width: 360, height: 640, generation: 'Symbian Anna', year: 2011 },
  { model: 'Nokia E6', width: 480, height: 640, generation: 'Symbian Anna', year: 2011, note: 'Portrait VGA' }
];

export type ResolutionGroup = {
  label: string;
  width: number;
  height: number;
  count: number;
  models: string[];
};

export const RESOLUTION_GROUPS: ResolutionGroup[] = Object.values(
  DEVICES.reduce<Record<string, ResolutionGroup>>((groups, device) => {
    const key = `${device.width}x${device.height}`;
    if (!groups[key]) {
      groups[key] = {
        label: `${device.width} × ${device.height}`,
        width: device.width,
        height: device.height,
        count: 0,
        models: []
      };
    }
    groups[key].count += 1;
    groups[key].models.push(device.model.replace('Nokia ', ''));
    return groups;
  }, {})
).sort((a, b) => a.width * a.height - b.width * b.height);

export const GENERATIONS = [...new Set(DEVICES.map((d) => d.generation))];
