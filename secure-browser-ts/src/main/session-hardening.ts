import { Session } from 'electron';

export function hardenSession(target: Session): void {
  target.webRequest.onBeforeSendHeaders((details, callback) => {
    details.requestHeaders['DNT'] = '1';
    details.requestHeaders['Sec-GPC'] = '1';
    details.requestHeaders['Sec-CH-UA'] = '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"';
    details.requestHeaders['Sec-CH-UA-Platform'] = '"Windows"';
    details.requestHeaders['Sec-CH-UA-Mobile'] = '?0';
    callback({ cancel: false, requestHeaders: details.requestHeaders });
  });
}
