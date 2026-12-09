// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Czytanie (czytanie) - IX OIG, zawody indywidualne, etap II

    Obserwacje:
    1. Bajtek może skończyć przerwę wcześniej, więc każdy rozdział może zaczynać na początku przerwy.
    2. Rozdział długości d zajmuje wtedy ceil(d / 10) przerw, czyli wymaga ceil(d / 10) - 1 = (d - 1) / 10
       zakładek. Zaczęcie rozdziału w środku przerwy nigdy nie zmniejsza liczby przerw, które obejmuje.
    3. Wynik to suma (d_i - 1) / 10.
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

void solve(){
    int n;
    cin >> n;
    long long wynik = 0;
    for(int i = 0; i < n; i++){
        long long d;
        cin >> d;
        wynik += (d - 1) / 10; // tyle razy przerywamy rozdział w środku
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
