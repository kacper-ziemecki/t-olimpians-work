// T-OLIMPIANS TEAM POLAND - SOLUTION
// Obserwacje:
// 1. Najwieksza liczba antypierwsza <= n to najmniejsza liczba <= n o najwiekszej liczbie dzielnikow.
// 2. Taka liczba jest iloczynem kolejnych liczb pierwszych 2, 3, 5, ... z nierosnacymi wykladnikami. Inaczej zamiana wykladnikow dalaby mniejsza liczbe.
// 3. Takich liczb jest malo, wiec sprawdzamy wszystkie rekurencja. Wystarcza liczby pierwsze do 29.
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

const int P[] = {2, 3, 5, 7, 11, 13, 17, 19, 23, 29};
long long n, wyn = 1;
int najw = 1;

// x - liczba, dz - ile ma dzielnikow, i - numer liczby pierwszej, mx - limit wykladnika
void szukaj(long long x, int dz, int i, int mx){
    if(dz > najw || (dz == najw && x < wyn)){
        najw = dz;
        wyn = x;
    }
    if(i == 10) return;
    for(int w = 1; w <= mx; w++){
        x *= P[i];
        if(x > n) return;
        szukaj(x, dz * (w + 1), i + 1, w);
    }
}

void solve(){
    cin >> n;
    szukaj(1, 1, 0, 31);
    cout << wyn << endl;
}

int main(){
    ios_base::sync_with_stdio(0);
    cin.tie(0);
    cout.tie(0);
    solve();
}
