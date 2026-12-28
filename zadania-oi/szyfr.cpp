// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Podzbiorow jest 2^40, ale wystarczy podzielic liczby na dwie polowy i dla kazdej wypisac 2^20 sum.
// 2. Posortowana liste sum powiekszamy o liczbe x scalajac liste z ta sama lista przesunieta o x. Sortowanie nie jest potrzebne.
// 3. Dwoma wskaznikami znajdujemy sumy p + q = S, po jednej z kazdej polowy.
// 4. Trzymamy same sumy, zeby zmiescic sie w pamieci. Uzyte liczby odtwarzamy na koncu prostym przeszukiwaniem polowy.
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

int n, a[45];
string t;

// posortowane sumy podzbiorow liczb a[l..r-1]
vector<int> sumy(int l, int r){
    vector<int> s = {0}, p, w;
    for(int i = l; i < r; i++){
        p = s;
        for(int &x : p) x += a[i];
        w.resize(2 * s.size());
        merge(s.begin(), s.end(), p.begin(), p.end(), w.begin());
        swap(s, w);
    }
    return s;
}

// wybiera sposrod a[i..r-1] liczby o sumie x
bool odtworz(int i, int r, int x){
    if(x < 0) return 0;
    if(i == r) return x == 0;
    if(odtworz(i + 1, r, x)) return 1;
    t[i] = '1';
    if(odtworz(i + 1, r, x - a[i])) return 1;
    t[i] = '0';
    return 0;
}

void solve(){
    int s;
    cin >> n;
    for(int i = 0; i < n; i++) cin >> a[i];
    cin >> s;
    t = string(n, '0');
    vector<int> p = sumy(0, n / 2), q = sumy(n / 2, n);
    int j = q.size() - 1;
    for(int x : p){
        while(j >= 0 && q[j] > s - x) j--;
        if(j < 0) break;
        if(q[j] == s - x){
            odtworz(0, n / 2, x);
            odtworz(n / 2, n, s - x);
            break;
        }
    }
    cout << t << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
