// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Zeby odroznic 1 od wszystkich liczb pierwszych, trzeba zapytac o kazda z nich. W najgorszym przypadku nie da sie wiec zadac mniej pytan, niz jest liczb pierwszych <= n.
// 2. Pytamy o kolejne liczby pierwsze. Pamietamy D - znany dzielnik liczby k, wiec k / D <= n / D.
// 3. Po odpowiedzi NIE dla p liczba k / D ma tylko dzielniki pierwsze wieksze od p. Po odpowiedzi TAK mnozymy D przez p i pytamy o to samo p jeszcze raz.
// 4. Gdy p > n / D, to k / D = 1, wiec k = D. Po TAK granica n / D maleje co najmniej dwa razy, dlatego pytan nie jest wiecej niz liczb pierwszych <= n.
// 5. To zadanie z biblioteka maja.h, nie uzywamy wejscia ani wyjscia.
#include<bits/stdc++.h>
#include "maja.h"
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
    const int N = 1000000;
    vector<bool> zl(N + 1);
    vector<int> pr; // liczby pierwsze
    for(int i = 2; i <= N; i++) if(!zl[i]){
        pr.pb(i);
        for(long long j = (long long)i * i; j <= N; j += i) zl[j] = 1;
    }
    while(int n = gramy_dalej()){
        int D = 1, i = 0;
        while(i < (int)pr.size() && pr[i] <= n / D){
            if(czy_podzielna_przez(D * pr[i])) D *= pr[i];
            else i++;
        }
        zgaduj(D);
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
