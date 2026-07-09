type RefreshTask = () => Promise<void>;

let activeRefresh: Promise<void> | null = null;

export async function runExclusiveRefresh(task: RefreshTask): Promise<void> {
  if (!activeRefresh) {
    activeRefresh = task().finally(() => {
      activeRefresh = null;
    });
  }

  await activeRefresh;
}
