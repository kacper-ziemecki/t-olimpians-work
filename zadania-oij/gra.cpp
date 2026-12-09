// T-OLIMPIANS TEAM POLAND - SOLUTION
/*
    Gra (gra) - VIII OIG, zawody indywidualne, etap I

    Obserwacje:
    1. Potęgi dwójki nigdy nie dzielą się przez 3 (dają reszty 1 lub 2 mod 3).
    2. Z N podzielnego przez 3 każdy ruch prowadzi do N niepodzielnego przez 3.
    3. Z N ≡ 1 odejmujemy 1, z N ≡ 2 odejmujemy 2 - wracamy do liczby podzielnej przez 3
       (także 0, z którego nie ma ruchu). Zatem pozycje przegrywające to N ≡ 0 (mod 3),
       czyli Bartek wygrywa dokładnie wtedy, gdy 3 | N.
    Złożoność: O(T).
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
    int T;
    cin >> T;
    while(T--){
        long long n;
        cin >> n;
        cout << (n % 3 == 0 ? "TAK" : "NIE") << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
