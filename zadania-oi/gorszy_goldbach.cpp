// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Liczby pierwsze leza gesto, wiec odejmujac od k najwieksza liczbe pierwsza dostajemy mala reszte.
// 2. Skladniki maja byc rozne, wiec kazdy nastepny musi byc mniejszy od poprzedniego.
// 3. Jesli reszty nie da sie rozlozyc (np. 1, 2, 4, 9), probujemy mniejszej liczby pierwszej.
// 4. Pierwszosc sprawdzamy dzielac przez liczby nieparzyste do pierwiastka.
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

vector<int> w; // skladniki od najwiekszego

bool pierwsza(int x){
    for(int i = 3; i <= x / i; i += 2) if(x % i == 0) return false;
    return true;
}

// rozklada k na rozne nieparzyste liczby pierwsze mniejsze od lim
bool rozloz(int k, int lim){
    if(k == 0) return true;
    int p = min(k, lim - 1);
    if(p % 2 == 0) p--;
    for(; p >= 3; p -= 2){
        if(!pierwsza(p)) continue;
        w.pb(p);
        if(rozloz(k - p, p)) return true;
        w.pop_back();
    }
    return false;
}

void solve(){
    int n, k;
    cin >> n;
    while(n--){
        cin >> k;
        w.clear();
        rozloz(k, INT_MAX);
        cout << w.size() << endl;
        for(int i = w.size() - 1; i >= 0; i--) cout << w[i] << (i ? ' ' : '\n');
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
