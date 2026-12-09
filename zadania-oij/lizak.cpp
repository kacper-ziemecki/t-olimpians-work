// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Lizak (liz) - XVI OIJ, II etap

    Obserwacje:
    1. Najkrótszy smaczny fragment zaczyna się i kończy częścią smaku, który występuje w nim
       3 razy - inaczej dałoby się go skrócić.
    2. Te 3 części możemy wziąć jako trzy kolejne wystąpienia tego smaku w lizaku: gdyby między
       nimi było jeszcze jedno, fragment od niego byłby krótszy.
    3. Sortujemy pary (smak, pozycja). Części jednego smaku stoją wtedy obok siebie, ułożone
       według pozycji, więc dla każdych trzech kolejnych par o tym samym smaku fragment ma
       długość poz[i + 2] - poz[i] + 1. Wynik to najmniejsza taka długość albo NIE.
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
    vector<pair<int, int>> czesci(n); // (smak, pozycja)
    for(int i = 0; i < n; i++){
        cin >> czesci[i].first;
        czesci[i].second = i;
    }
    sort(czesci.begin(), czesci.end());

    int wynik = INT_MAX;
    for(int i = 0; i + 2 < n; i++){
        if(czesci[i].first == czesci[i + 2].first){
            wynik = min(wynik, czesci[i + 2].second - czesci[i].second + 1);
        }
    }
    if(wynik == INT_MAX) cout << "NIE" << endl;
    else cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);

    solve();
}
