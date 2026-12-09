// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Kosmiczny pościg (kos) - IV OIG, etap III

    Obserwacje:
    1. Strzały padają w chwilach 0, 1, 2, ... Wróg i (v_i > v_0) dogania Bajtoksa w chwili
       T_i = (a_0 - a_i) / (v_i - v_0); trzeba go zestrzelić najpóźniej w chwili
       d_i = floor(T_i). Wolniejsi wrogowie nigdy nie dogonią (d_i = nieskończoność).
    2. Warunek "tylko jeden wróg dokładnie w chwili przeładowania" spełnia się sam: w jednej
       chwili strzelamy do jednego wroga, a pozostali z tym samym T_i muszą zginąć wcześniej.
    3. To szeregowanie zadań jednostkowych z terminami: strzelamy w kolejności rosnących
       terminów; da się wtedy i tylko wtedy, gdy dla każdego D liczba wrogów z terminem
       <= D jest co najwyżej D + 1. Terminy >= n są nieistotne (obcinamy do n).
    4. Limit 32 MB przy n = 10^6: zamiast list kubełków sortujemy przez zliczanie w płaskich
       tablicach i wypisujemy wynik bez budowania dużego napisu.
    Złożoność: O(n).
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
    long long a0, v0;
    cin >> n >> a0 >> v0;
    vector<int> d(n + 1), cnt(n + 2, 0);
    for(int i = 1; i <= n; i++){
        long long a, v;
        cin >> a >> v;
        long long t = n;
        if(v > v0) t = min<long long>(n, (a0 - a) / (v - v0)); // ostatnia chwila strzału
        d[i] = t;
        cnt[t]++;
    }
    long long ile = 0; // liczba wrogów z terminem <= D
    for(int D = 0; D <= n; D++){
        ile += cnt[D];
        if(ile > D + 1){
            cout << "GAME OVER" << endl;
            return;
        }
    }
    // sortowanie przez zliczanie: start[D] = pierwsza pozycja terminu D
    int s = 0;
    for(int D = 0; D <= n; D++){
        int c = cnt[D];
        cnt[D] = s;
        s += c;
    }
    vector<int> kol(n);
    for(int i = 1; i <= n; i++) kol[cnt[d[i]]++] = i;
    for(int i = 0; i < n; i++) cout << kol[i] << (i + 1 < n ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
