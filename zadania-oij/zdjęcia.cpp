// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Zdjęcia (zdj) - Letni obóz treningowy OIJ 2020, dzień 2

    Obserwacje:
    1. Cyfry są w ASCII przed literami, więc pliki dwóch różnych wydarzeń nigdy się nie przeplatają:
       jeśli nazwa A jest prefiksem B, to po wspólnym prefiksie A ma cyfrę, a B literę.
       Zdjęcia są zatem pogrupowane po wydarzeniach posortowanych zwykłym porządkiem napisów.
    2. Sumy prefiksowe P_i po posortowanych wydarzeniach + wyszukiwanie binarne dają wydarzenie
       i numer k zdjęcia w nim. Zostaje znaleźć k-tą leksykograficznie liczbę z [1, P].
    3. Schodzimy po drzewie prefiksów dziesiętnych. Liczba liczb z [1, P] o prefiksie q długości L
       (r = len(P) - L): (10^r - 1) / 9 liczb krótszych niż P plus składnik dla długości len(P):
       10^r, gdy q < prefiks P, (P mod 10^r) + 1, gdy q == prefiks P, 0, gdy q > prefiks P.
       Każdy poziom to <= 10 dzieci po O(1), poziomów <= 18.
    Złożoność: O(S log S + Q (log N + 180)), S - suma długości nazw.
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

long long pw[20];

// k-ta (od 1) leksykograficznie liczba z [1, P], jako napis
string kta(long long P, long long k){
    string ps = to_string(P), q;
    int len = ps.size();
    int rel = 0; // relacja q do prefiksu P tej samej długości: -1 mniejszy, 0 równy, 1 większy
    while(true){
        if(!q.empty()){
            k--;                    // sama liczba q
            if(k == 0) return q;
        }
        int L = q.size() + 1;       // długość dziecka
        int r = len - L;
        for(int d = (q.empty() ? 1 : 0); d <= 9; d++){
            int crel = rel != 0 ? rel : (d < ps[L - 1] - '0' ? -1 : (d == ps[L - 1] - '0' ? 0 : 1));
            long long cnt = (pw[r] - 1) / 9;                    // długości L..len-1
            if(crel < 0) cnt += pw[r];                          // długość len, wszystkie
            else if(crel == 0) cnt += P % pw[r] + 1;            // długość len, do P
            if(k <= cnt){ q += char('0' + d); rel = crel; break; }
            k -= cnt;
        }
    }
}

void solve(){
    pw[0] = 1;
    for(int i = 1; i < 19; i++) pw[i] = pw[i - 1] * 10;

    int n;
    cin >> n;
    vector<pair<string, long long>> ev(n);
    for(auto &e : ev) cin >> e.first >> e.second;
    sort(ev.begin(), ev.end());
    vector<long long> pre(n + 1, 0);
    for(int i = 0; i < n; i++) pre[i + 1] = pre[i] + ev[i].second;

    int q;
    cin >> q;
    while(q--){
        long long k;
        cin >> k;
        if(k > pre[n]){ cout << "NIE" << endl; continue; }
        int i = lower_bound(pre.begin() + 1, pre.end(), k) - pre.begin() - 1; // wydarzenie z k-tym zdjęciem
        cout << ev[i].first << kta(ev[i].second, k - pre[i]) << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
