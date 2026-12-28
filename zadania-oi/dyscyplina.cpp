// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Dzien k obsluguje stosy z bitow k. Z tw. Halla D dni wystarcza, gdy dla kazdego zbioru M stosow A(M) + z(M, D) <= D, gdzie z(M, D) = #{1 <= k <= D : k & M = 0}.
// 2. z liczymy cyfrowo: dla kazdej jedynki b liczby D (od gory), dopoki zadna wyzsza jedynka D nie lezy w M, dochodzi 2^(liczba pozycji ponizej b spoza M). Pierwsza jedynka D nalezaca do M (c) konczy sumowanie (wtedy -1, bo k = 0 sie nie liczy).
// 3. Maksimum A(M) + z liczymy DP od gory przy ustalonym |M| = T, ze stanem = ile wybrano powyzej. Ponizej c wybor jest wolny, wiec bierzemy najwieksze a z prefiksu. Minimalne D szukamy binarnie.
// 4. Dla n >= 70 dni ponizej 2^(n-1) z nadmiarem wystarcza stosom 1..n-1 (2^(n-2) > suma a), wiec wynik to 2^(n-1) + a_n - 1.
// 5. Sedzia jest 32-bitowy (bez __int128), wiec uzywamy wlasnej pary ull jako liczby 128-bitowej.
#include<bits/stdc++.h>
#include<ext/pb_ds/tree_policy.hpp>
#include<ext/pb_ds/assoc_container.hpp>
using namespace std;
using namespace __gnu_pbds;
typedef tree<int, null_type, less<int>, rb_tree_tag, tree_order_statistics_node_update> pbds;
#define endl '\n'
#define pb push_back
void dbg_out(){cout << endl; }
template<typename Head, typename... Tail> void dbg_out(Head H, Tail... T){cout << ' ' << H; dbg_out(T...);}
#define dbg(...) cout << '(' << #__VA_ARGS__ << "):", dbg_out(__VA_ARGS__)

typedef unsigned long long ull;

const ull MOD = 1000000007ULL;
struct U { ull h, l; };
U operator+(U a, U b){ U r; r.l = a.l + b.l; r.h = a.h + b.h + (r.l < a.l); return r; }
bool operator<(U a, U b){ return a.h != b.h ? a.h < b.h : a.l < b.l; }
U pw(int e){ return e < 64 ? U{0, 1ULL << e} : U{1ULL << (e - 64), 0}; }
U fromU(ull x){ return U{0, x}; }
U dec(U a){ if(a.l == 0) a.h--; a.l--; return a; }
U shr1(U a){ return U{a.h >> 1, (a.l >> 1) | (a.h << 63)}; }
U shl(U a, int e){ while(e--){ a.h = (a.h << 1) | (a.l >> 63); a.l <<= 1; } return a; }
int bitlen(U a){ if(a.h) return 64 + 64 - __builtin_clzll(a.h); return a.l ? 64 - __builtin_clzll(a.l) : 0; }
int bitAt(U a, int i){ return i < 64 ? (a.l >> i) & 1 : (a.h >> (i - 64)) & 1; }

int n;
vector<ull> a;           // a[1..n]
vector<vector<ull>> pre; // pre[L][r] = suma r najwiekszych wsrod a[1..L]

bool check(U D){
    int B = bitlen(D);
    if(B < n) return false;
    U best = fromU(0);
    for(int T = 0; T <= n; T++){
        vector<U> dp(T + 2); vector<char> ok(T + 2, 0);
        dp[0] = fromU(0); ok[0] = 1;
        for(int p = B; p >= 1; p--){
            int one = bitAt(D, p - 1);
            vector<U> nd(T + 2); vector<char> nok(T + 2, 0);
            auto upd = [&](int c, U v){ if(!nok[c] || nd[c] < v){ nd[c] = v; nok[c] = 1; } };
            for(int cnt = 0; cnt <= T; cnt++){
                if(!ok[cnt]) continue;
                U val = dp[cnt];
                int rem = T - cnt;
                if(rem <= p - 1) upd(cnt, one ? val + pw(p - 1 - rem) : val); // p poza M
                if(p <= n && cnt + 1 <= T && T - cnt - 1 <= p - 1){       // p w M
                    if(one){
                        int r = T - cnt - 1, L = min(p - 1, n);
                        if(r <= L){
                            U cand = dec(val + fromU(a[p]) + pw(p - 1 - r) + fromU(pre[L][r]));
                            if(best < cand) best = cand;
                        }
                    } else upd(cnt + 1, val + fromU(a[p]));
                }
            }
            dp = nd; ok = nok;
        }
        if(ok[T] && best < dp[T]) best = dp[T];
    }
    return !(D < best);
}

void solve(){
    cin >> n;
    a.assign(n + 1, 0);
    for(int i = 1; i <= n; i++) cin >> a[i];
    if(n >= 70){
        ull p2 = 1;
        for(int i = 1; i < n; i++) p2 = p2 * 2 % MOD;
        cout << (p2 + a[n] % MOD + MOD - 1) % MOD << endl;
        return;
    }
    pre.assign(n + 1, {});
    for(int L = 0; L <= n; L++){
        vector<ull> s(a.begin() + 1, a.begin() + 1 + L);
        sort(s.rbegin(), s.rend());
        pre[L].assign(L + 1, 0);
        for(int r = 1; r <= L; r++) pre[L][r] = pre[L][r - 1] + s[r - 1];
    }
    ull mxa = *max_element(a.begin() + 1, a.end());
    U lo = fromU(1), hi = shl(fromU(mxa), n) + pw(n - 1);
    while(lo < hi){
        U mid = shr1(lo + hi);
        if(check(mid)) hi = mid;
        else lo = mid + fromU(1);
    }
    ull two64 = ((1ULL << 63) % MOD) * 2 % MOD;
    cout << ((lo.h % MOD) * two64 % MOD + lo.l % MOD) % MOD << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
