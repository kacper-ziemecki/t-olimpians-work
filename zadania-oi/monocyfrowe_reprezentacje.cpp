// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Z[d] = liczby, ktorych najkrotsza reprezentacja ma dlugosc d. Na poczatku jest w nim liczba K...K (d cyfr).
// 2. Dalej laczymy dwa krotsze wyrazenia o dlugosciach i oraz d - i jednym z czterech dzialan.
// 3. Znak nie ma znaczenia: zamiast ujemnej wartosci mozna uzyc dodatniej i zamienic + z -, wiec trzymamy wartosci bezwzgledne.
// 4. Zbiory sa male (okolo tysiaca liczb dla d = 7), wiec mozna przejrzec wszystkie pary.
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
    int k, n;
    cin >> k >> n;
    map<int, int> dl; // liczba -> najkrotsza reprezentacja
    vector<int> z[9];
    int rep = 0;
    for(int d = 1; d <= 8; d++){
        rep = rep * 10 + k;
        auto dodaj = [&](int x){
            if(dl.insert({x, d}).second) z[d].pb(x);
        };
        dodaj(rep);
        for(int i = 1; i <= d / 2; i++) for(int a : z[i]) for(int b : z[d - i]){
            dodaj(a + b);
            dodaj(abs(a - b));
            dodaj(a * b);
            if(b && a % b == 0) dodaj(a / b);
            if(a && b % a == 0) dodaj(b / a);
        }
    }
    while(n--){
        int a;
        cin >> a;
        if(dl.count(a)) cout << dl[a] << endl;
        else cout << "NIE" << endl;
    }
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
