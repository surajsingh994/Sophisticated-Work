export function formatAppDate(dateInput: Date | string | number, user?: any, options?: Intl.DateTimeFormatOptions) {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";

  const timeZone = user?.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;
  const locale = user?.language || "en-US";
  const dateStyle = user?.dateFormat === "DD/MM/YYYY" ? "en-GB" : 
                    user?.dateFormat === "YYYY-MM-DD" ? "en-CA" : "en-US";
  // "en-CA" defaults to YYYY-MM-DD in Intl.DateTimeFormat
  
  const formatterOptions: Intl.DateTimeFormatOptions = {
    timeZone,
    ...options
  };

  // If options are not provided, provide a default format based on preferences
  if (!options) {
      if (user?.dateFormat === "DD/MM/YYYY") {
          formatterOptions.day = "2-digit";
          formatterOptions.month = "2-digit";
          formatterOptions.year = "numeric";
      } else if (user?.dateFormat === "YYYY-MM-DD") {
          formatterOptions.year = "numeric";
          formatterOptions.month = "2-digit";
          formatterOptions.day = "2-digit";
      } else {
          formatterOptions.month = "2-digit";
          formatterOptions.day = "2-digit";
          formatterOptions.year = "numeric";
      }
  }

  // Handle time format if hours/minutes are requested
  if (options?.hour) {
     formatterOptions.hour12 = user?.timeFormat !== "24-hour";
  }

  try {
    const formatter = new Intl.DateTimeFormat(locale, formatterOptions);
    return formatter.format(date);
  } catch (e) {
    return date.toLocaleDateString();
  }
}

export function getAppDate(dateInput: Date | string | number, user?: any) {
  // Returns a new Date object shifted to match the user's timezone 'local' time
  // This is useful for date-fns which operates on local time.
  const date = new Date(dateInput);
  if (!user?.timeZone) return date;
  
  try {
    const tzStr = new Intl.DateTimeFormat('en-US', {
      timeZone: user.timeZone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false
    }).format(date);
    
    // tzStr is like "12/31/2026, 23:59:59"
    const [datePart, timePart] = tzStr.split(', ');
    const [m, d, y] = datePart.split('/');
    const [h, min, s] = timePart.split(':');
    
    return new Date(Number(y), Number(m) - 1, Number(d), Number(h), Number(min), Number(s));
  } catch (e) {
    return date;
  }
}
