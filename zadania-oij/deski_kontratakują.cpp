// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Deski kontratakują (dek) - XIV OIJ, I etap (tura ukryta)

    Obserwacje:
    1. Z deski długości L da się wyciąć floor(L / s) kawałków długości s.
       Bok s jest możliwy <=> suma floor(L_i / s) >= 4.
    2. Potrzebujemy tylko 4 kawałków, więc używamy co najwyżej 4 desek - zawsze opłaca się wziąć
       4 najdłuższe (dłuższa deska daje nie mniej kawałków).
    3. Warunek z obs. 1 jest monotoniczny po s - wyszukujemy binarnie największe s.
       Gdy nawet s = 1 nie działa (łączna długość < 4), odpowiedź to 0.
    Złożoność: O(N + log max L).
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

void solve(){
    int n;
    cin >> n;
    vector<long long> l(n);
    for(auto &x : l) cin >> x;
    int k = min(n, 4);
    partial_sort(l.begin(), l.begin() + k, l.end(), greater<long long>()); // 4 najdłuższe
    auto ile = [&](long long s){ long long c = 0; for(int i = 0; i < k; i++) c += l[i] / s; return c; };
    if(ile(1) < 4){ cout << 0 << endl; return; }
    long long lo = 1, hi = l[0];
    while(lo < hi){
        long long mid = (lo + hi + 1) / 2;
        if(ile(mid) >= 4) lo = mid; else hi = mid - 1;
    }
    cout << lo * lo << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
