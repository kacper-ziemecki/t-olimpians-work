// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Spóźnienia (spo) - XX OIJ, II etap

    Obserwacje:
    1. Dla ustalonego startu symulacja to: t = 0, potem dla kolejnych rycerzy t = max(t, B_j) + A_j.
    2. Rozwijając tę rekurencję: wynik = max po rycerzach j (w kolejności przemówień)
       z (B_j + suma A od rycerza j do ostatniego). Ostatni rycerz, na którego czekano, wyznacza
       wynik; składnik pierwszego rycerza jest >= sumy wszystkich A, więc brak czekania też się liczy.
    3. Rozwijamy okrąg w tablicę długości 2N, P[k] = A_0 + ... + A_{k-1}. Dla startu s:
       wynik = max_{k in [s, s+N-1]} (B_k + P[s+N] - P[k]) = P[s+N] + max_{k in [s, s+N-1]} (B_k - P[k]).
    4. To maksimum w przesuwanym oknie długości N - kolejka monotoniczna (deque).
    5. Wyniki do ok. 2 * 10^14 + 10^9 - long long.
    Złożoność: O(N).
*/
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

typedef long long ll;

void solve(){
    int n;
    cin >> n;
    vector<ll> a(n), b(n);
    for(auto &x : a) cin >> x;
    for(auto &x : b) cin >> x;

    // okrąg rozwinięty w tablicę 2N (obs. 3)
    vector<ll> P(2 * n + 1, 0), C(2 * n);
    for(int k = 0; k < 2 * n; k++){
        P[k + 1] = P[k] + a[k % n];
        C[k] = b[k % n] - P[k];
    }

    // max C w oknach [s, s+N-1] - w deque trzymamy indeksy o malejących wartościach C (obs. 4)
    deque<int> dq;
    vector<ll> ans(n);
    for(int k = 0; k < 2 * n - 1; k++){
        while(!dq.empty() && C[dq.back()] <= C[k]) dq.pop_back();
        dq.pb(k);
        int s = k - n + 1; // okno kończące się na k zaczyna się w s
        if(s < 0) continue;
        while(dq.front() < s) dq.pop_front();
        ans[s] = P[s + n] + C[dq.front()];
    }

    for(int s = 0; s < n; s++) cout << ans[s] << " \n"[s == n - 1];
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
