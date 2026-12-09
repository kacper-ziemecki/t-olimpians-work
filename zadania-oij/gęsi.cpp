// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Gęsi (gesi) - VIII OIG, zawody drużynowe, etap II

    Obserwacje:
    1. Gęsi to proste x = X_i + V_i t. Po ostatnim wyprzedzeniu kolejność jest już na zawsze
       zgodna z prędkościami, więc szukamy chwili T ostatniego przecięcia.
    2. Ostatnie przecięcie zbioru prostych zachodzi między prostymi sąsiednimi w kolejności
       nachyleń: tuż po T proste przechodzące przez wspólny punkt są w porządku prędkości
       i leżą obok siebie. Wystarczy więc sprawdzić pary sąsiednie po posortowaniu po V:
       jeśli szybsza jest z tyłu, spotkają się w chwili (X_s - X_f) / (V_f - V_s).
    3. W chwili T jest remis, więc wynik to najmniejsza liczba całkowita większa od T:
       floor(T) + 1 (lub 0, gdy kolejność jest dobra od początku). Ułamki porównujemy
       mnożeniem na krzyż (long long).
    Złożoność: O(N log N).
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
    vector<long long> X(n), V(n);
    for(auto &x : X) cin >> x;
    for(auto &v : V) cin >> v;
    vector<int> id(n);
    iota(id.begin(), id.end(), 0);
    sort(id.begin(), id.end(), [&](int a, int b){ return V[a] < V[b]; });
    long long bp = -1, bq = 1; // największy czas spotkania bp / bq
    for(int i = 0; i + 1 < n; i++){
        int s = id[i], f = id[i + 1]; // wolniejsza s, szybsza f
        if(X[f] < X[s]){
            long long p = X[s] - X[f], q = V[f] - V[s];
            if(bp < 0 || p * bq > bp * q){ bp = p; bq = q; }
        }
    }
    cout << (bp < 0 ? 0 : bp / bq + 1) << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
