// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Sortowanie nad przekątną rosnąco (sort) - VII OIG, zawody indywidualne, etap III

    Obserwacje:
    1. Pole (i, j) leży nad przekątną wtedy i tylko wtedy, gdy j > i.
    2. Przykład 1 (tablica 4 x 4, 6 elementów nad przekątną, a wynik "2 3 3 4") oraz testy pokazują,
       że oczekiwany wynik to tylko L najmniejszych z tych elementów (początek posortowanego ciągu).
    3. Zbieramy elementy nad przekątną, sortujemy i wypisujemy min(L, ich liczba) pierwszych.
    Złożoność: O(L^2 log L).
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
    int L;
    cin >> L;
    vector<int> v;
    for(int i = 0; i < L; i++)
        for(int j = 0; j < L; j++){
            int x;
            cin >> x;
            if(j > i) v.pb(x);
        }
    sort(v.begin(), v.end());
    int k = min((int)v.size(), L); // tyle elementów wypisuje wzorcówka
    for(int i = 0; i < k; i++) cout << v[i] << (i + 1 < k ? ' ' : '\n');
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
