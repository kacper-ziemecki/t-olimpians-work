// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Ciąg rosnący (ros) - XVIII OIJ, II etap

    Obserwacje:
    1. Dla ustalonego K zostają elementy podzielne przez K. Ciąg jest ściśle rosnący <=> każda z tych
       wartości występuje co najwyżej raz, a idąc po wartościach K, 2K, 3K, ... ich pozycje rosną.
    2. Sprawdzamy każde K od 1 do 10^6, przeglądając jego wielokrotności (do max A).
       Łącznie M/1 + M/2 + ... + M/M ~ M ln M ~ 1.4 * 10^7 kroków; przy pierwszym błędzie przerywamy.
    3. K, które nie dzieli żadnego elementu, daje pusty (też poprawny) ciąg - zostanie wybrane,
       gdy nic lepszego nie ma (np. dla 7 7 7 7 7 wypiszemy 2).
    Złożoność: O(N + M log M), M = 10^6.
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

const int M = 1000000;

void solve(){
    int n;
    cin >> n;
    vector<int> cnt(M + 1, 0), pos(M + 1, 0); // ile razy wystąpiła wartość i na której pozycji
    int mx = 0;
    for(int i = 0; i < n; i++){
        int a;
        cin >> a;
        cnt[a]++;
        pos[a] = i;
        mx = max(mx, a);
    }

    int best = -1, bestK = 1;
    for(int K = 1; K <= M; K++){
        int ile = 0, ostPoz = -1;
        bool ok = true;
        for(int v = K; v <= mx; v += K){ // obs. 1
            if(!cnt[v]) continue;
            if(cnt[v] > 1 || pos[v] < ostPoz){ ok = false; break; }
            ostPoz = pos[v];
            ile++;
        }
        if(ok && ile > best){
            best = ile;
            bestK = K;
        }
    }
    cout << bestK << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
