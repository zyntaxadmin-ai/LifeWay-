import { memo } from 'react';

import { formatTime, type TimeFormat } from '@/domain/dates';
import type { Task } from '@/domain/types';
import { Rise, TaskCard } from '@/ui/components';

type TaskItemProps = {
  task: Task;
  done: boolean;
  order: number;
  first: boolean;
  last: boolean;
  timeFormat: TimeFormat;
  onToggle: (task: Task, done: boolean) => void;
  onOpen: (task: Task) => void;
};

export const TaskItem = memo(function TaskItem({
  task,
  done,
  order,
  first,
  last,
  timeFormat,
  onToggle,
  onOpen,
}: TaskItemProps) {
  return (
    <Rise order={order}>
      <TaskCard
        title={task.title}
        note={task.note}
        time={formatTime(task.time, timeFormat)}
        important={task.priority === 'important'}
        done={done}
        first={first}
        last={last}
        onToggle={() => onToggle(task, !done)}
        onPress={() => onOpen(task)}
      />
    </Rise>
  );
});
