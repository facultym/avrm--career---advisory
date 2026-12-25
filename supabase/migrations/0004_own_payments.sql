-- Students can see their own payments (amount, date, Razorpay payment number) on their account page.
drop policy if exists "own payments read" on public.payments;
create policy "own payments read" on public.payments for select using (auth.uid() = user_id);
