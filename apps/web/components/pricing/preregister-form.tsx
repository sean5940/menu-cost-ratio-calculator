import { useId, useMemo, useRef, useState, type FormEvent, type JSX, type MouseEvent } from 'react';
import { track } from '../../lib/analytics';
import { formatWon } from '../../lib/format';
import { isLockedSource, ROUTES, type AppNavigator, type PricingSource } from '../../lib/nav';
import { createFirestorePreregisterClient, isValidEmail, type Plan, type PreregisterClient } from '../../lib/preregister';
import { CheckIcon, SpinnerIcon, WarningIcon } from '../icons';

// 요금은 시안 예시가 아니라 안내하는 가격 그 자체다.
const MONTHLY_PRICE = 3900;
const YEARLY_PRICE = 39000;

type Status = 'idle' | 'invalid' | 'sending' | 'offline' | 'server' | 'done';

const PRIMARY_ACTION =
  'inline-flex min-h-11 items-center justify-center gap-2 rounded-control bg-primary px-4 text-body font-semibold text-on-primary disabled:cursor-not-allowed disabled:bg-hairline disabled:text-muted';

// 새 탭 열기·가운데 클릭은 브라우저에 맡기고 일반 왼쪽 클릭만 앱 안 이동으로 바꾼다.
function isPlainClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

function PlanOption(props: {
  name: string;
  value: Plan;
  plan: Plan;
  label: string;
  price: number;
  inputKey: string;
  priceKey: string;
  onChoose(plan: Plan): void;
}): JSX.Element {
  return (
    <label className="flex min-h-11 items-center gap-3 rounded-control border border-line bg-surface px-3 py-2">
      <input
        type="radio"
        name={props.name}
        value={props.value}
        checked={props.plan === props.value}
        onChange={() => props.onChoose(props.value)}
        data-ux-key={props.inputKey}
        className="size-5 shrink-0 accent-primary"
      />
      <span className="flex-1 text-body font-semibold">{props.label}</span>
      <span data-ux-key={props.priceKey} className="text-body font-bold tabular-nums">
        {formatWon(props.price)}
      </span>
    </label>
  );
}

// 요금 주기·이메일을 받아 출시 알림을 등록하는 폼. 보내기 결과에 따라 같은 자리에서 오류·실패·완료로 바뀐다.
// client 를 안 주면 Firestore 클라이언트를 한 번 만든다. 만들기만 해서는 네트워크를 열지 않는다.
// source 는 가격 안내를 처음 연 진입 경로다. 「다시 보내기」 로 성공해도 같은 값을 싣는다.
export function PreregisterForm(props: { source: PricingSource; navigator: AppNavigator; client?: PreregisterClient }): JSX.Element {
  const { source } = props;
  const client = useMemo(() => props.client ?? createFirestorePreregisterClient(), [props.client]);
  const baseId = useId();
  const emailRef = useRef<HTMLInputElement>(null);
  const [plan, setPlan] = useState<Plan>('monthly');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const emailId = `${baseId}-email`;
  const errorId = `${baseId}-email-error`;
  const sending = status === 'sending';
  const failed = status === 'offline' || status === 'server';

  const submit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const value = email.trim();
    if (!isValidEmail(value)) {
      setStatus('invalid');
      emailRef.current?.focus();
      return;
    }
    setStatus('sending');
    const result = await client.submit(value, plan);
    if (result.ok) {
      track({ name: 'preregister_submitted', params: { plan, source } });
      if (isLockedSource(source)) track({ name: 'locked_preregister_submitted', params: { plan, source } });
      setStatus('done');
    } else {
      setStatus(result.reason);
    }
  };

  const backToApp = (event: MouseEvent<HTMLAnchorElement>): void => {
    if (!isPlainClick(event)) return;
    event.preventDefault();
    props.navigator.push(ROUTES.app);
  };

  if (status === 'done') {
    return (
      <section role="status" className="flex flex-col items-start gap-2 rounded-group bg-surface p-4">
        <p className="flex items-center gap-2 text-base font-bold">
          <CheckIcon className="shrink-0 text-primary" />
          <span data-ux-key="ux.menu_cost_ratio_calculator.03.submit_done">등록되었습니다.</span>
        </p>
        <p className="text-body text-muted break-keep">출시되면 이 이메일로 한 번 알려 드립니다.</p>
        <a
          href={ROUTES.app}
          data-ux-key="ux.menu_cost_ratio_calculator.03.back_to_app"
          onClick={backToApp}
          className="inline-flex min-h-11 items-center text-body font-semibold text-primary underline underline-offset-4"
        >
          메뉴 원가로 돌아가기
        </a>
      </section>
    );
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4 rounded-group bg-surface p-4">
      <fieldset disabled={sending} className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-semibold text-muted">요금 주기</legend>
        <PlanOption
          name={`${baseId}-plan`}
          value="monthly"
          plan={plan}
          label="월 구독"
          price={MONTHLY_PRICE}
          inputKey="ux.menu_cost_ratio_calculator.03.plan_monthly"
          priceKey="ux.menu_cost_ratio_calculator.03.price_monthly"
          onChoose={setPlan}
        />
        <PlanOption
          name={`${baseId}-plan`}
          value="yearly"
          plan={plan}
          label="연 구독"
          price={YEARLY_PRICE}
          inputKey="ux.menu_cost_ratio_calculator.03.plan_yearly"
          priceKey="ux.menu_cost_ratio_calculator.03.price_yearly"
          onChoose={setPlan}
        />
      </fieldset>
      <p className="text-body text-muted break-keep">지금은 결제하지 않습니다. 출시되면 고른 요금 주기로 알려 드립니다.</p>

      <div className="flex flex-col gap-1">
        <label htmlFor={emailId} className="text-sm font-semibold text-muted">
          이메일
        </label>
        <input
          ref={emailRef}
          id={emailId}
          data-ux-key="ux.menu_cost_ratio_calculator.03.email_input"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          value={email}
          disabled={sending}
          onChange={(event) => {
            setEmail(event.target.value);
            if (status === 'invalid') setStatus('idle');
          }}
          aria-invalid={status === 'invalid'}
          aria-describedby={status === 'invalid' ? errorId : undefined}
          className={`min-h-11 w-full min-w-0 rounded-control border bg-surface px-3 text-base text-ink ${status === 'invalid' ? 'border-error' : 'border-line'}`}
        />
        {status === 'invalid' ? (
          <p id={errorId} role="alert" data-ux-key="ux.menu_cost_ratio_calculator.03.email_error" className="text-sm text-error break-keep">
            이메일 형식이 아닙니다. name@example.com 처럼 @ 뒤에 주소를 넣어 주세요.
          </p>
        ) : null}
      </div>

      <div className="flex flex-col items-start">
        <p className="text-sm text-muted break-keep">이메일은 출시 알림을 보내는 데만 씁니다.</p>
        <a
          href="/privacy/"
          data-ux-key="ux.menu_cost_ratio_calculator.03.privacy_link"
          className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline underline-offset-4"
        >
          개인정보 처리방침
        </a>
      </div>

      {failed ? (
        <button type="submit" data-ux-key="ux.menu_cost_ratio_calculator.03.retry" className={PRIMARY_ACTION}>
          다시 보내기
        </button>
      ) : (
        <button
          type="submit"
          data-ux-key="ux.menu_cost_ratio_calculator.03.preregister_submit"
          disabled={sending}
          className={PRIMARY_ACTION}
        >
          {sending ? (
            <>
              <SpinnerIcon className="animate-spin" />
              보내는 중
            </>
          ) : (
            '출시 알림 받기'
          )}
        </button>
      )}

      {failed ? (
        <p
          role="alert"
          data-ux-key="ux.menu_cost_ratio_calculator.03.submit_failed"
          className="flex items-start gap-2 text-sm text-error break-keep"
        >
          <WarningIcon className="shrink-0" />
          {status === 'offline'
            ? '연결이 끊겨 보내지 못했습니다. 입력한 이메일은 그대로 있습니다.'
            : '보내지 못했습니다. 잠시 뒤 다시 보내 주세요.'}
        </p>
      ) : null}
    </form>
  );
}
