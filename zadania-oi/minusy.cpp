// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Przed x2 zawsze stoi minus, bo inaczej nie byloby rozwiazania.
// 2. Dzielimy wyrazenie na bloki: zmienna ze znakiem minus i wszystkie nastepne ze znakiem plus.
// 3. Blok -a +b +c to to samo co -(a-b-c), wiec wystarczy objac nawiasem kazdy blok dluzszy niz jedna zmienna.
// 4. Nawiasow jest najwyzej tyle, ile blokow, czyli mniej niz n.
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
    string z(n, '-'), wynik; // z[i] - znak przed zmienna i (liczac od 0)
    for(int i = 1; i < n; i++) cin >> z[i];
    for(int i = 1; i < n; ){
        int j = i + 1;
        while(j < n && z[j] == '+') j++;
        // blok to zmienne i..j-1, w srodku jest j-i-1 minusow
        wynik += '-';
        if(j - i > 1) wynik += '(' + string(j - i - 1, '-') + ')';
        i = j;
    }
    cout << wynik << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
