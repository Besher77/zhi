import { useMemo, useState } from "react";
import type { OrderRatingLine } from "@/types/order-rating-ui";
import { orderRatingErrorKey } from "@/services/order-ratings";
import { StarRatingInput } from "@/components/ui/star-rating-input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

type TFn = (key: string) => string;

type SubmitVars = {
  orderId: string;
  overallStars: number;
  comment: string;
  lines: { orderItemId: string; stars: number }[];
};

interface Props {
  orderId: string;
  lines: OrderRatingLine[];
  t: TFn;
  submit: {
    mutateAsync: (v: SubmitVars) => Promise<void>;
    isPending: boolean;
  };
}

export function OrderRatingForm({ orderId, lines, t, submit }: Props) {
  const p = "ordersPage.rating";
  const initialLineStars = useMemo(() => {
    const m: Record<string, number> = {};
    for (const l of lines) m[l.id] = 5;
    return m;
  }, [lines]);

  const [overall, setOverall] = useState(5);
  const [lineStars, setLineStars] = useState<Record<string, number>>(initialLineStars);
  const [comment, setComment] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const setLine = (id: string, n: number) => {
    setLineStars((s) => ({ ...s, [id]: n }));
  };

  const onSubmit = async () => {
    setErr(null);
    const payloadLines = lines.map((l) => ({
      orderItemId: l.id,
      stars: lineStars[l.id] ?? 5,
    }));
    try {
      await submit.mutateAsync({
        orderId,
        overallStars: overall,
        comment,
        lines: payloadLines,
      });
    } catch (e) {
      const key = orderRatingErrorKey(e);
      setErr(t(`${p}.error.${key}`));
    }
  };

  return (
    <section className="space-y-5 rounded-sm border border-border bg-card/40 px-4 py-5">
      <div>
        <h2 className="font-serif text-lg text-primary">{t(`${p}.title`)}</h2>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          {t(`${p}.hint`)}
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {t(`${p}.overall`)}
        </p>
        <StarRatingInput value={overall} onChange={setOverall} />
      </div>

      <ul className="space-y-4 border-t border-border/60 pt-4">
        {lines.map((l) => (
          <li key={l.id} className="space-y-2">
            <p className="text-sm font-medium text-foreground">{l.productName}</p>
            <StarRatingInput
              value={lineStars[l.id] ?? 5}
              onChange={(n) => setLine(l.id, n)}
            />
          </li>
        ))}
      </ul>

      <div className="space-y-2">
        <label
          htmlFor="order-rating-comment"
          className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground"
        >
          {t(`${p}.commentOptional`)}
        </label>
        <Textarea
          id="order-rating-comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          rows={3}
          className="rounded-sm border-border bg-background text-sm"
          placeholder={t(`${p}.commentPh`)}
        />
      </div>

      {err ? <p className="text-sm text-destructive">{err}</p> : null}

      <Button
        type="button"
        className="flex items-center justify-center rounded-sm bg-primary text-primary-foreground"
        disabled={submit.isPending}
        onClick={() => void onSubmit()}
      >
        {submit.isPending ? (
          <>
            <Spinner className="me-2 size-4" />
            {t(`${p}.sending`)}
          </>
        ) : (
          t(`${p}.submit`)
        )}
      </Button>
    </section>
  );
}
