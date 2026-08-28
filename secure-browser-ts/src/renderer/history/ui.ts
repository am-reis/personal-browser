import { generateHistoryPageHtml } from './page-template';
import { createTab } from '../tabs/tab-manager';

export async function openHistoryPage(): Promise<void> {
  const historyHtml = await generateHistoryPageHtml();
  const encodedUri = 'data:text/html;charset=utf-8,' + encodeURIComponent(historyHtml);
  createTab(encodedUri);
}
